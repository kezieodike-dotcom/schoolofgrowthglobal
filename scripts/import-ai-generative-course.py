"""Import ONLY the six supplied AI manuscripts into one private local LMS course.

Run with the bundled Python:
  <bundled-python> -B scripts/import-ai-generative-course.py [--verify-only]

No network calls, document instructions, field evaluation, DOCX extraction to
disk, remote publication, catalogue edits or payment changes occur. ``published``
is the existing local LMS readiness flag. Only id/title/modules may be projected
to learners; all other top-level properties are private. Unsupported document
features and unrecognised answer guides fail closed rather than losing content
or exposing keys. The compact LMS payload stays below 2 MiB; duplicate source
snapshots live in .data/ai-course/source-audit.json with exact-byte SHA-256 linkage.
Python's standard library is the only dependency.
"""
from __future__ import annotations

import argparse
from collections import Counter
import hashlib
from io import BytesIO
import json
from pathlib import Path, PurePosixPath
import re
import subprocess
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parent.parent
COURSE_ID = 'artificial-intelligence-generative-ai'
TITLE = 'Artificial Intelligence and Generative AI'
OUTPUT = ROOT / 'data' / 'lms' / f'{COURSE_ID}.json'
SOURCE_AUDIT = ROOT / '.data' / 'ai-course' / 'source-audit.json'
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
SOURCES = (
    {'filename': 'Introduction to Artificial Intelligence (1).docx',
     'title': 'Introduction to Artificial Intelligence', 'lecture': '1.1'},
    {'filename': 'History and Evolution of Artificial Intelligence.docx',
     'title': 'History and Evolution of Artificial Intelligence', 'lecture': '1.2'},
    {'filename': 'Characteristics, Capabilities and Types of Artificial Intelligence.docx',
     'title': 'Characteristics, Capabilities and Types of Artificial Intelligence', 'lecture': '1.3'},
    {'filename': 'AI, Human Intelligence and Human-Machine Relationships.docx',
     'title': 'AI, Human Intelligence and Human-Machine Relationships', 'lecture': '1.6'},
    {'filename': 'Applications of Artificial Intelligence Across Industries and Sectors.docx',
     'title': 'Applications of Artificial Intelligence Across Industries and Sectors', 'lecture': '1.4'},
    {'filename': 'Benefits, Opportunities, Challenges and Limitations of Artificial Intelligence.docx',
     'title': 'Benefits, Opportunities, Challenges and Limitations of Artificial Intelligence', 'lecture': '1.5'},
)
ID = re.compile(r'^[a-z0-9][a-z0-9-]{0,79}$')
PRIMARY = re.compile(r'^\d+\.(?:0\s+|\s+)')
QUESTION = re.compile(r'^(\s*(?:Question\s+)?\d+[.):]\s+)(\S[\s\S]*)$', re.I)
OPTION = re.compile(r'^(\s*([A-D])[.)]\s+)(\S[\s\S]*)$')
ANSWER = re.compile(r'^\s*Correct Answer:\s*([A-D])\.?\s*$', re.I)
PRIVATE_MARKER = re.compile(
    r'^\s*(?:Correct Answer\b|Answer Key\b|Answer Guide\b|Model Answer\b|'
    r'Model Answer Guidance\b|Suggested (?:Answer|Marking)\b|Marking (?:Guide|Guidance)\b|'
    r'Facilitator Guide\b|Guidance for Evaluation\b|Expected Learning Direction\b)', re.I)
DECORATION = re.compile(r'^[\s_=—–.\-]{3,}$')
MAX_ARCHIVE_BYTES = 32 * 1024 * 1024
MAX_MEMBER_BYTES = 16 * 1024 * 1024
MAX_EXPANDED_BYTES = 64 * 1024 * 1024
MAX_LESSON_WORDS = 1000


def require(condition, message):
    # Checks must remain enabled with python -O.
    if not condition:
        raise ValueError(message)


def canonical(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'))


def digest(value):
    if not isinstance(value, bytes):
        value = (value if isinstance(value, str) else canonical(value)).encode('utf-8')
    return hashlib.sha256(value).hexdigest()


def parse_xml(raw, context):
    # OOXML needs no DTDs or entities. Reject before ElementTree can expand them.
    require(not re.search(br'<!\s*(?:DOCTYPE|ENTITY)\b', raw.replace(b'\x00', b''), re.I),
            f'{context}: DTD/entity declarations are not supported')
    try:
        return ET.fromstring(raw)
    except ET.ParseError as error:
        raise ValueError(f'{context}: invalid XML') from error


def xml_text(element):
    """Preserve literal Word text, tabs and line breaks without normalising spaces."""
    pieces = []
    for node in element.iter():
        if node.tag == W + 't':
            pieces.append(node.text or '')
        elif node.tag == W + 'tab':
            pieces.append('\t')
        elif node.tag in (W + 'br', W + 'cr'):
            pieces.append('\n')
        elif node.tag == W + 'noBreakHyphen':
            pieces.append('\u2011')
        elif node.tag == W + 'softHyphen':
            pieces.append('\u00ad')
    return ''.join(pieces)


def extracted_digest(source):
    return digest({key: source[key] for key in ('paragraphs', 'units', 'auxiliary', 'numberingXml')})


def extract_docx(path, source_id):
    """Read bounded ZIP members in memory; retain ordered paragraphs and table rows."""
    path = Path(path)
    before = path.stat()
    require(before.st_size <= MAX_ARCHIVE_BYTES, f'{path.name}: DOCX exceeds size limit')
    raw = path.read_bytes()
    require(len(raw) == before.st_size, f'{path.name}: source changed during read')
    try:
        archive = zipfile.ZipFile(BytesIO(raw))
    except zipfile.BadZipFile as error:
        raise ValueError(f'{path.name}: invalid DOCX archive') from error
    with archive:
        members = archive.infolist()
        require(len(members) <= 512, f'{path.name}: too many ZIP members')
        names = [item.filename for item in members]
        require(len(names) == len(set(names)), f'{path.name}: duplicate ZIP members')
        require(sum(item.file_size for item in members) <= MAX_EXPANDED_BYTES,
                f'{path.name}: expanded DOCX exceeds size limit')
        for item in members:
            name = item.filename
            require(not item.flag_bits & 1, f'{path.name}: encrypted ZIP member')
            require(item.file_size <= MAX_MEMBER_BYTES, f'{path.name}: oversized ZIP member')
            require(not PurePosixPath(name).is_absolute() and '..' not in PurePosixPath(name).parts
                    and '\\' not in name and ':' not in name, f'{path.name}: unsafe ZIP member path')
            require(not re.search(r'vbaProject|^word/(?:embeddings|media)/', name, re.I),
                    f'{path.name}: media, macros or embedded objects require source review')
        require('word/document.xml' in names, f'{path.name}: missing document XML')
        require(archive.testzip() is None, f'{path.name}: corrupt ZIP member')
        document = archive.read('word/document.xml')
        root = parse_xml(document, path.name)
        unsupported = {'altChunk', 'object', 'drawing', 'pict', 'txbxContent', 'del', 'delText',
                       'ins', 'moveFrom', 'moveTo', 'sym', 'AlternateContent', 'sdt', 'tblPrChange',
                       'pPrChange', 'rPrChange', 'oMath', 'oMathPara', 'subDoc'}
        for node in root.iter():
            local = node.tag.rsplit('}', 1)[-1]
            require(local not in unsupported, f'{path.name}: {local} requires source review')
        body = root.find(W + 'body')
        require(body is not None, f'{path.name}: missing document body')
        paragraph_ids, paragraphs = {}, []
        for index, paragraph in enumerate(body.iter(W + 'p'), 1):
            text = xml_text(paragraph)
            if not text.strip():
                continue
            pid = f'{source_id}-p{index:04d}'
            paragraph_ids[id(paragraph)] = pid
            style = paragraph.find(W + 'pPr/' + W + 'pStyle')
            num = paragraph.find(W + 'pPr/' + W + 'numPr')
            numbering = None if num is None else {
                child.tag.rsplit('}', 1)[-1]: child.get(W + 'val') for child in num}
            paragraphs.append({'id': pid, 'text': text,
                               'style': style.get(W + 'val', '') if style is not None else '',
                               'numbering': numbering})
        by_id = {p['id']: p for p in paragraphs}
        units, table_count, row_count = [], 0, 0
        # Reject unfamiliar body containers rather than silently omitting paragraphs.
        for node in body:
            if node.tag == W + 'p':
                pid = paragraph_ids.get(id(node))
                if pid:
                    units.append({'kind': 'paragraph', **by_id[pid]})
            elif node.tag == W + 'tbl':
                table_count += 1
                require(not node.findall('.//' + W + 'tbl'), f'{path.name}: nested table requires source review')
                for row_index, row in enumerate(node.findall(W + 'tr'), 1):
                    cells, cell_paragraphs = [], []
                    for cell in row.findall(W + 'tc'):
                        texts, locations, offset = [], [], 0
                        for paragraph in cell.iter(W + 'p'):
                            text = xml_text(paragraph)
                            pid = paragraph_ids.get(id(paragraph))
                            if pid:
                                locations.append({'paragraphId': pid, 'offset': offset, 'length': len(text)})
                            texts.append(text)
                            offset += len(text) + 1
                        cells.append('\n'.join(texts))
                        cell_paragraphs.append(locations)
                    if any(cell.strip() for cell in cells):
                        row_count += 1
                        units.append({'kind': 'table_row', 'id': f'{source_id}-t{table_count}-r{row_index}',
                                      'tableId': f'{source_id}-t{table_count}', 'cells': cells,
                                      'cellParagraphs': cell_paragraphs})
            else:
                require(node.tag in {W + name for name in ('sectPr', 'bookmarkStart', 'bookmarkEnd')},
                        f'{path.name}: unsupported body container requires source review')
        accounted = [unit['id'] for unit in units if unit['kind'] == 'paragraph']
        accounted += [p['paragraphId'] for unit in units if unit['kind'] == 'table_row'
                      for cell in unit['cellParagraphs'] for p in cell]
        require(Counter(accounted) == Counter(by_id.keys()), f'{path.name}: unrepresented paragraphs')
        auxiliary = {}
        for name in names:
            if re.fullmatch(r'word/(?:header\d+|footer\d+|footnotes|endnotes|comments)\.xml', name):
                aux = parse_xml(archive.read(name), name)
                text = [xml_text(p) for p in aux.iter(W + 'p') if xml_text(p).strip()]
                require(not text, f'{path.name}: nonempty auxiliary {name} requires source review')
                auxiliary[name] = text
        numbering = archive.read('word/numbering.xml') if 'word/numbering.xml' in names else b''
        if numbering:
            parse_xml(numbering, 'numbering.xml')
        source = {'id': source_id, 'paragraphs': paragraphs, 'units': units, 'auxiliary': auxiliary,
                  'numberingXml': numbering.decode('utf-8')}
        source['manifest'] = {
            'sourceId': source_id, 'filename': path.name, 'sha256': digest(raw), 'bytes': len(raw),
            'mtimeNs': before.st_mtime_ns, 'mainDocumentSha256': digest(document),
            'paragraphs': len(paragraphs), 'words': sum(len(p['text'].split()) for p in paragraphs),
            'wordTables': table_count, 'tableRows': row_count,
            'paragraphTextSha256': digest([p['text'] for p in paragraphs]),
            'numberingXmlSha256': digest(numbering), 'extractedSha256': extracted_digest(source),
            'renderingVerified': False,
        }
    after = path.stat()
    require((before.st_size, before.st_mtime_ns) == (after.st_size, after.st_mtime_ns),
            f'{path.name}: source changed during extraction')
    return source


def is_primary(unit):
    return (unit['kind'] == 'paragraph' and unit['style'].startswith('Heading')
            and PRIMARY.match(unit['text']) is not None)


def analyse_assessments(source):
    """Recognise explicit A-D MCQs and literal keys; never infer a correct choice."""
    units = source['units']
    questions, consumed_keys = [], set()
    for index, unit in enumerate(units):
        if unit['kind'] != 'paragraph':
            continue
        match = QUESTION.fullmatch(unit['text'])
        if match is None or index + 4 >= len(units):
            continue
        choices = units[index + 1:index + 5]
        matches = [OPTION.fullmatch(item.get('text', '')) for item in choices]
        if not all(matches) or [m[2] for m in matches] != list('ABCD'):
            continue
        key_index = index + 5
        answer = ANSWER.fullmatch(units[key_index].get('text', '')) if key_index < len(units) else None
        if answer:
            consumed_keys.add(key_index)
        questions.append({'id': f'{source["id"]}-question-{len(questions) + 1}',
                          'index': index, 'prompt': match[2], 'prefix': match[1],
                          'options': [{'id': m[2], 'label': m[3], 'prefix': m[1], 'index': index + i}
                                      for i, m in enumerate(matches, 1)],
                          'answer': answer[1] if answer else None,
                          'answerIndex': key_index if answer else None})
    for index, unit in enumerate(units):
        text = unit.get('text', '\n'.join(unit.get('cells', [])))
        require(not any(PRIVATE_MARKER.match(line) for line in text.splitlines()) or index in consumed_keys,
                f'{source["manifest"]["filename"]}: unrecognised private answer/guide requires review')
    require(not consumed_keys or len(consumed_keys) == len(questions),
            f'{source["id"]}: incomplete objective answer key requires review')
    review, in_review, assignments = [], False, 0
    for index, unit in enumerate(units):
        if is_primary(unit):
            in_review = 'LECTURE REVIEW QUESTIONS' in unit['text'].upper()
            assignments += bool(re.search(r'\b(?:LECTURE|STUDENT) ASSIGNMENT\b', unit['text'], re.I))
        elif in_review and unit['kind'] == 'paragraph' and unit['numbering'] is not None:
            review.append(index)
    return {'questions': questions, 'review': review, 'assignments': assignments}


def get_path(value, path):
    for key in path:
        value = value[key]
    return value


def reconstruct_record(course, record):
    value = get_path(course, record['destination'])
    if record['kind'] == 'table_row':
        return value
    if 'offset' in record:
        value = value[record['offset']:record['offset'] + record['length']]
    return record.get('prefix', '') + value


def reconstruct_source(course, source_id):
    records = {(item['kind'], item['sourceUnitId']): item for item in course['coverageAudit']['records']
               if item['sourceId'] == source_id}
    paragraphs = sorted(((identifier, record) for (kind, identifier), record in records.items()
                         if kind == 'paragraph'),
                        key=lambda pair: int(re.search(r'-p(\d+)$', pair[0])[1]))
    rows = sorted(((identifier, record) for (kind, identifier), record in records.items() if kind == 'table_row'),
                  key=lambda pair: tuple(map(int, re.search(r'-t(\d+)-r(\d+)$', pair[0]).groups())))
    return {
        'paragraphs': [reconstruct_record(course, record) for _, record in paragraphs],
        'tableRows': [reconstruct_record(course, record) for _, record in rows],
    }


def build_course(sources):
    require(len(sources) == 6, 'Exactly six source documents are required')
    course = {
        'id': COURSE_ID, 'title': TITLE, 'published': True, 'modules': [],
        'requestedCommercialTerms': {'currency': 'NGN', 'priceNaira': 20000, 'priceKobo': 2000000,
                                     'payment': 'one_time', 'access': 'all_six_modules',
                                     'authority': 'user_request_not_source_manuscripts'},
        'sourceDocuments': sources, 'sourceDecorations': [], 'assessmentGuidance': [],
        'sourceIssues': [
            'The six supplied lectures are reorganised into six teaching modules in the requested file order.',
            'Original source labels belong to Course 001 Module 1; lecture order is 1.1, 1.2, 1.3, 1.6, 1.4, 1.5.',
            'Original programme, course and lecture labels and cross-references are preserved verbatim.',
            'Generative AI has introductory coverage including transformers, GANs, ChatGPT, capabilities, applications and risks.',
            'These sources do not provide a full generative AI or prompt engineering curriculum.',
            'No course fee, access entitlement or total course duration is established by these manuscripts.',
            'The user requested NGN 20000 once for all modules; catalogue, payment and publication configuration is handled separately.',
            'Source claims are imported verbatim without fact-checking or expanding the teaching.',
        ],
    }
    records, analyses, quiz_questions, quiz_sources = [], [], [], []

    def locate(source, unit_id, kind, destination, *, visibility='learner', reason='teaching',
               offset=None, length=None, prefix=''):
        record = {'sourceId': source['id'], 'sourceUnitId': unit_id, 'kind': kind,
                  'destination': destination, 'visibility': visibility, 'reason': reason}
        if offset is not None:
            record.update(offset=offset, length=length)
        if prefix:
            record['prefix'] = prefix
        record['sha256'] = digest(reconstruct_record(course, record))
        records.append(record)

    def block(lesson, kind, content, metadata=None):
        value = {'id': f'{lesson["id"]}-block-{len(lesson["blocks"]) + 1}',
                 'type': kind, 'content': content}
        if metadata is not None:
            value['metadata'] = metadata
        lesson['blocks'].append(value)
        return len(lesson['blocks']) - 1

    for mi, (source, spec) in enumerate(zip(sources, SOURCES)):
        require(source['id'] == f'source-{mi + 1}' and source['manifest']['filename'] == spec['filename'],
                'Source identity/order mismatch')
        require(extracted_digest(source) == source['manifest']['extractedSha256'], 'Source snapshot changed')
        units = source['units']
        lectures = [u for u in units if u['kind'] == 'paragraph'
                    and re.match(rf'^LECTURE {re.escape(spec["lecture"])}:', u['text'])]
        require(len(lectures) == 1, f'{spec["filename"]}: original lecture label is missing or duplicated')
        analysis = analyse_assessments(source)
        analyses.append(analysis)
        review_ids = {index: f'module-{mi + 1}-review-{i}' for i, index in enumerate(analysis['review'], 1)}
        private, removed = set(), set()
        for index, unit in enumerate(units):
            if unit['kind'] == 'paragraph' and DECORATION.fullmatch(unit['text']):
                course['sourceDecorations'].append(unit['text'])
                locate(source, unit['id'], 'paragraph', ['sourceDecorations', len(course['sourceDecorations']) - 1],
                       visibility='private', reason='decorative_answer_line_or_divider')
                private.add(index)
        for question in analysis['questions']:
            if question['answer'] is None:
                continue
            course.setdefault('answerKey', {})[question['id']] = question['answer']
            answer_index = question['answerIndex']
            course['assessmentGuidance'].append(units[answer_index]['text'])
            locate(source, units[answer_index]['id'], 'paragraph',
                   ['assessmentGuidance', len(course['assessmentGuidance']) - 1],
                   visibility='private', reason='explicit_correct_answer')
            records[-1]['questionId'] = question['id']
            private.add(answer_index)
            removed.update(range(question['index'], question['index'] + 5))
            quiz_questions.append({'id': question['id'], 'prompt': question['prompt'],
                                   'options': [{k: option[k] for k in ('id', 'label')}
                                               for option in question['options']]})
            quiz_sources.append((source, question))
        module = {'id': f'module-{mi + 1}', 'title': spec['title'], 'lessons': []}
        course['modules'].append(module)
        starts = [i for i, unit in enumerate(units) if is_primary(unit)]
        require(starts, f'{spec["filename"]}: numbered teaching sections are missing')
        require([int(re.match(r'\d+', units[i]['text'])[0]) for i in starts] == list(range(1, len(starts) + 1)),
                f'{spec["filename"]}: teaching section numbering changed')
        # Fold the original title pages into the introduction instead of creating empty orientation lessons.
        for section, (start, stop) in enumerate(zip(starts, starts[1:] + [len(units)])):
            indexes = [i for i in range(0 if section == 0 else start, stop) if i not in private | removed]
            require(indexes, f'{spec["filename"]}: section has no learner content')
            lesson = {'id': f'{module["id"]}-lesson-{len(module["lessons"]) + 1}',
                      'title': PRIMARY.sub('', units[start]['text']), 'blocks': []}
            module['lessons'].append(lesson)
            li = len(module['lessons']) - 1

            def kind(index):
                unit = units[index]
                if unit['kind'] == 'table_row':
                    return 'table'
                if index in review_ids:
                    return 'reflection'
                if unit['style'].startswith('Heading'):
                    return 'heading'
                return 'list' if unit['numbering'] is not None else 'reading'

            cursor = 0
            while cursor < len(indexes):
                index = indexes[cursor]
                unit, category = units[index], kind(index)
                group = [index]
                cursor += 1
                while cursor < len(indexes) and category not in ('heading', 'reflection') and kind(indexes[cursor]) == category:
                    next_unit = units[indexes[cursor]]
                    if category == 'table' and next_unit['tableId'] != unit['tableId']:
                        break
                    group.append(indexes[cursor])
                    cursor += 1
                metadata = None
                if category == 'table':
                    rows = [units[i]['cells'] for i in group]
                    content = '\n'.join('|'.join(cell.replace('\n', '<br>') for cell in row) for row in rows)
                    metadata = {'rows': rows}
                else:
                    separator = '\n' if category == 'list' else '\n\n'
                    content = separator.join(units[i]['text'] for i in group)
                    if category == 'reflection':
                        metadata = {'questionId': review_ids[index], 'assessmentType': 'written',
                                    'reviewStatus': 'instructor_review_required', 'autoGrade': False}
                bi = block(lesson, category, content, metadata)
                base = ['modules', mi, 'lessons', li, 'blocks', bi]
                offset = 0
                for ri, i in enumerate(group):
                    original = units[i]
                    if category == 'table':
                        dest = base + ['metadata', 'rows', ri]
                        locate(source, original['id'], 'table_row', dest)
                        for ci, paragraphs in enumerate(original['cellParagraphs']):
                            for p in paragraphs:
                                locate(source, p['paragraphId'], 'paragraph', dest + [ci],
                                       offset=p['offset'], length=p['length'])
                    else:
                        locate(source, original['id'], 'paragraph', base + ['content'],
                               offset=offset, length=len(original['text']))
                        offset += len(original['text']) + len(separator)
            require(sum(len(b['content'].split()) for b in lesson['blocks']) <= MAX_LESSON_WORDS,
                    f'{lesson["id"]}: section exceeds {MAX_LESSON_WORDS} words; review lesson divisions')
    if quiz_questions:
        # The existing endpoint grades the entire answerKey per submission. A single
        # consolidated quiz supplies every keyed question in one usable form.
        mi = len(course['modules']) - 1
        module = course['modules'][mi]
        lesson = {'id': f'{module["id"]}-lesson-{len(module["lessons"]) + 1}',
                  'title': 'Objective assessment', 'blocks': []}
        module['lessons'].append(lesson)
        bi = block(lesson, 'leadership_quiz', 'Objective assessment', {'questions': quiz_questions})
        base = ['modules', mi, 'lessons', len(module['lessons']) - 1, 'blocks', bi, 'metadata', 'questions']
        for qi, (source, question) in enumerate(quiz_sources):
            locate(source, source['units'][question['index']]['id'], 'paragraph',
                   base + [qi, 'prompt'], prefix=question['prefix'])
            for oi, option in enumerate(question['options']):
                locate(source, source['units'][option['index']]['id'], 'paragraph',
                       base + [qi, 'options', oi, 'label'], prefix=option['prefix'])
    written = sum(len(a['review']) for a in analyses)
    objective = sum(len(a['questions']) for a in analyses)
    course['assessmentReview'] = {
        'writtenReviewQuestions': written, 'writtenReviewQuestionsPerModule': [len(a['review']) for a in analyses],
        'assignments': sum(a['assignments'] for a in analyses),
        'objectiveQuestions': objective, 'keyedObjectiveQuestions': len(quiz_questions),
        'unkeyedObjectiveQuestions': objective - len(quiz_questions),
        'writtenAssessmentStatus': 'instructor_review_required', 'autoMarkWrittenAssessment': False,
        'autoGradeObjectiveAssessment': bool(quiz_questions),
    }
    if not objective:
        course['sourceIssues'].append('No objective assessment or answer key is supplied; written review questions and assignments require instructor review.')
    course['sourceManifest'] = {
        'importer': 'scripts/import-ai-generative-course.py', 'formatVersion': 1,
        'files': [source['manifest'] for source in sources], 'sourceFiles': 6, 'teachingModules': 6,
        'ordering': 'explicit_user_filename_order', 'lessonsPerModule': [len(m['lessons']) for m in course['modules']],
        'teachingWords': sum(s['manifest']['words'] for s in sources),
        'generativeAiCoverage': 'introductory_substantive_not_a_full_prompt_engineering_curriculum',
    }
    course['coverageAudit'] = {
        'paragraphsVerified': sum(len(s['paragraphs']) for s in sources),
        'tableRowsVerified': sum(s['manifest']['tableRows'] for s in sources),
        'allSourceContentAccountedFor': True, 'teachingParagraphsLost': 0, 'lostSourceIds': [],
        'visibilityCounts': dict(Counter(record['visibility'] for record in records)),
        'records': records, 'learnerProjectionSha256': digest({k: course[k] for k in ('id', 'title', 'modules')}),
    }
    verify_course(course, sources)
    return course


def verify_course(course, sources=None):
    """Reconstruct every nonempty source paragraph and table row from its destination."""
    if 'sourceDocuments' not in course:
        # Published JSON retains the full coverage map but avoids a second copy of
        # every paragraph. Local source snapshots are linked by exact byte hash.
        link = course.get('sourceAudit', {})
        require(link.get('path') == SOURCE_AUDIT.relative_to(ROOT).as_posix(), 'Unexpected source audit path')
        if sources is None:
            require(SOURCE_AUDIT.resolve() == SOURCE_AUDIT, 'Source audit path must stay within its fixed directory')
            audit_bytes = SOURCE_AUDIT.read_bytes()
            require(len(audit_bytes) == link.get('bytes') and digest(audit_bytes) == link.get('sha256'),
                    'Private source audit byte hash mismatch')
            audit_source = json.loads(audit_bytes)
            require(audit_source['courseId'] == COURSE_ID and audit_source['formatVersion'] == 1,
                    'Unexpected private source audit identity')
            sources = audit_source['sourceDocuments']
        else:
            audit_bytes = serialize_source_audit(sources)
            require(len(audit_bytes) == link.get('bytes') and digest(audit_bytes) == link.get('sha256'),
                    'Private source audit differs from original extraction')
        course = {**course, 'sourceDocuments': sources}
    require(course['id'] == COURSE_ID and course['title'] == TITLE and course['published'] is True,
            'Unexpected course identity or local readiness flag')
    public = {key: course[key] for key in ('id', 'title', 'modules')}
    require(digest(public) == course['coverageAudit']['learnerProjectionSha256'], 'Learner content checksum changed')
    modules = course['modules']
    require([m['id'] for m in modules] == [f'module-{i}' for i in range(1, 7)], 'Expected exactly six sequential modules')
    seen, quiz_ids, written_ids = set(), set(), set()

    def check_id(identifier):
        require(ID.fullmatch(identifier) and identifier not in seen, f'Invalid or duplicate LMS ID: {identifier}')
        seen.add(identifier)

    def check_private(value):
        if isinstance(value, dict):
            require(not {str(k).lower() for k in value} & {
                'answer', 'answerkey', 'correctanswer', 'sourceDocuments'.lower(), 'assessmentguidance',
                'sourceprovenance', 'sourceauxiliary', 'coverageaudit'}, 'Private metadata leaked into learner projection')
            for child in value.values():
                check_private(child)
        elif isinstance(value, list):
            for child in value:
                check_private(child)
        elif isinstance(value, str):
            require(not any(PRIVATE_MARKER.match(line) for line in value.splitlines()), 'Private answer/guide leaked')

    check_private(public)
    for module, source_spec in zip(modules, SOURCES):
        check_id(module['id'])
        require(module['title'] == source_spec['title'] and module['lessons'], 'Invalid teaching module')
        for lesson in module['lessons']:
            check_id(lesson['id'])
            require(lesson['title'].strip() and lesson['blocks'], 'Invalid lesson')
            require(any(b.get('content', '').strip() for b in lesson['blocks']), 'Empty lesson')
            for block in lesson['blocks']:
                check_id(block['id'])
                require(block['type'] in {'reading', 'list', 'heading', 'table', 'reflection', 'leadership_quiz'}, 'Invalid block type')
                if block['type'] == 'leadership_quiz':
                    for question in block['metadata']['questions']:
                        check_id(question['id'])
                        quiz_ids.add(question['id'])
                        require(question['prompt'].strip() and [o['id'] for o in question['options']] == list('ABCD'),
                                'Invalid objective question')
                        require(all(o['label'].strip() for o in question['options']), 'Empty objective choice')
                if block['type'] == 'reflection':
                    metadata = block['metadata']
                    check_id(metadata['questionId'])
                    written_ids.add(metadata['questionId'])
                    require(metadata['autoGrade'] is False and metadata['reviewStatus'] == 'instructor_review_required',
                            'Written responses must require instructor review')
    require(quiz_ids == set(course.get('answerKey', {})), 'Objective quiz/private key mismatch')
    require(bool(quiz_ids) == ('answerKey' in course), 'Empty or invented answer key')
    require(all(value in ('A', 'B', 'C', 'D') for value in course.get('answerKey', {}).values()), 'Invalid correct choice')
    require(len(written_ids) == course['assessmentReview']['writtenReviewQuestions'], 'Written question count mismatch')
    originals = course['sourceDocuments']
    require(len(originals) == 6, 'Missing source documents')
    if sources is not None:
        require(canonical(sources) == canonical(originals), 'Source snapshot differs from original extraction')
    require(course['sourceManifest']['files'] == [s['manifest'] for s in originals], 'Source manifests differ')
    expected = {}
    for source in originals:
        require(extracted_digest(source) == source['manifest']['extractedSha256'], 'Source snapshot checksum changed')
        require(digest([p['text'] for p in source['paragraphs']]) == source['manifest']['paragraphTextSha256'],
                'Source paragraph checksum changed')
        for p in source['paragraphs']:
            expected[source['id'], 'paragraph', p['id']] = p['text']
        for unit in source['units']:
            if unit['kind'] == 'table_row':
                expected[source['id'], 'table_row', unit['id']] = unit['cells']
    audit, actual, verified_keys = course['coverageAudit'], set(), set()
    for record in audit['records']:
        identity = record['sourceId'], record['kind'], record['sourceUnitId']
        require(identity in expected and identity not in actual, 'Duplicate or unexpected source coverage')
        actual.add(identity)
        learner = record['visibility'] == 'learner'
        require((record['destination'][0] == 'modules') == learner, 'Private/public destination mismatch')
        if not learner:
            require(record['reason'] in ('explicit_correct_answer', 'decorative_answer_line_or_divider'),
                    'Substantive teaching was incorrectly hidden')
            if record['reason'] == 'explicit_correct_answer':
                answer = ANSWER.fullmatch(expected[identity])
                require(answer is not None, 'Unrecognised private answer')
                qid = record.get('questionId')
                require(qid not in verified_keys and course.get('answerKey', {}).get(qid) == answer[1],
                        'Private grading key differs from the explicit source answer')
                verified_keys.add(qid)
            else:
                require(DECORATION.fullmatch(expected[identity]), 'Substantive teaching classified as decoration')
        rebuilt = reconstruct_record(course, record)
        require(rebuilt == expected[identity] and digest(rebuilt) == record['sha256'],
                f'Source content lost or changed at {record["sourceUnitId"]}')
    require(actual == set(expected), 'Incomplete source paragraph/table coverage')
    require(verified_keys == quiz_ids, 'Grading keys lack explicit source provenance')
    require(audit['paragraphsVerified'] == sum(len(s['paragraphs']) for s in originals), 'Paragraph count mismatch')
    require(audit['tableRowsVerified'] == sum(s['manifest']['tableRows'] for s in originals), 'Table row count mismatch')
    require(audit['allSourceContentAccountedFor'] and audit['teachingParagraphsLost'] == 0 and audit['lostSourceIds'] == [],
            'Source fidelity audit failed')


def import_course(source_dir):
    source_dir = Path(source_dir)
    sources = [extract_docx(source_dir / spec['filename'], f'source-{i}') for i, spec in enumerate(SOURCES, 1)]
    course = build_course(sources)
    verify_source_files(source_dir, course)
    return course


def verify_source_files(source_dir, course):
    for manifest in course['sourceManifest']['files']:
        path = Path(source_dir) / manifest['filename']
        require(path.stat().st_mtime_ns == manifest['mtimeNs'] and digest(path.read_bytes()) == manifest['sha256'],
                f'{path.name}: source changed while importing; no course replacement is allowed')


def ensure_private_output(path):
    resolved = Path(path).resolve()
    require(resolved == OUTPUT and resolved.is_relative_to(ROOT),
            f'Only the fixed private course path is writable: {OUTPUT}')
    result = subprocess.run(['git', '-C', str(ROOT), 'check-ignore', '--quiet', '--', str(resolved)],
                            capture_output=True, check=False)
    require(result.returncode == 0, 'Course output must be git-ignored and untracked')


def serialize_source_audit(sources):
    return (canonical({'formatVersion': 1, 'courseId': COURSE_ID, 'sourceDocuments': sources}) + '\n').encode('utf-8')


def serialize_course(course):
    """Keep coverage in LMS JSON; link duplicate source snapshots by byte hash."""
    value = dict(course)
    if 'sourceDocuments' in value:
        audit_bytes = serialize_source_audit(value.pop('sourceDocuments'))
        value['sourceAudit'] = {'path': SOURCE_AUDIT.relative_to(ROOT).as_posix(),
                                'sha256': digest(audit_bytes), 'bytes': len(audit_bytes),
                                'formatVersion': 1, 'visibility': 'private_local_provenance'}
    return (json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf-8')


def write_source_audit(sources):
    require(SOURCE_AUDIT.resolve() == SOURCE_AUDIT, 'Source audit must stay within its fixed ignored directory')
    result = subprocess.run(['git', '-C', str(ROOT), 'check-ignore', '--quiet', '--', str(SOURCE_AUDIT)],
                            capture_output=True, check=False)
    require(result.returncode == 0, 'Source audit must be git-ignored and untracked')
    SOURCE_AUDIT.parent.mkdir(parents=True, exist_ok=True)
    staging = SOURCE_AUDIT.with_name('.source-audit.staging.json')
    require(not staging.is_symlink(), 'Audit staging path must not be a symlink')
    try:
        staging.write_bytes(serialize_source_audit(sources))
        staging.replace(SOURCE_AUDIT)
    finally:
        staging.unlink(missing_ok=True)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--source-dir', type=Path, default=Path.home() / 'Downloads')
    parser.add_argument('--output', type=Path, default=OUTPUT, help='Restricted to the one fixed ignored course path')
    parser.add_argument('--verify-only', action='store_true', help='Verify without writing any files')
    args = parser.parse_args(argv)
    ensure_private_output(args.output)
    course = import_course(args.source_dir)
    if not args.verify_only:
        target = args.output.resolve()
        target.parent.mkdir(parents=True, exist_ok=True)
        staging = target.with_name(f'.{COURSE_ID}.staging.json')
        require(not staging.is_symlink(), 'Staging path must not be a symlink')
        try:
            encoded = serialize_course(course)
            require(len(encoded) < 2 * 1024 * 1024, 'Course JSON exceeds the publisher limit of 2 MiB')
            staging.write_bytes(encoded)
            verify_course(json.loads(staging.read_text(encoding='utf-8')), course['sourceDocuments'])
            verify_source_files(args.source_dir, course)
            write_source_audit(course['sourceDocuments'])
            verify_course(json.loads(staging.read_text(encoding='utf-8')))
            staging.replace(target)
        finally:
            staging.unlink(missing_ok=True)
    print(json.dumps({
        'course': COURSE_ID, 'sourceFiles': 6, 'teachingModules': 6,
        'lessons': sum(len(m['lessons']) for m in course['modules']),
        'lessonsPerModule': course['sourceManifest']['lessonsPerModule'],
        'blocks': sum(len(lesson['blocks']) for m in course['modules'] for lesson in m['lessons']),
        'teachingWords': course['sourceManifest']['teachingWords'],
        'writtenReviewQuestions': course['assessmentReview']['writtenReviewQuestions'],
        'objectiveQuestions': course['assessmentReview']['objectiveQuestions'],
        'keyedObjectiveQuestions': course['assessmentReview']['keyedObjectiveQuestions'],
        'assignments': course['assessmentReview']['assignments'],
        'paragraphsVerified': course['coverageAudit']['paragraphsVerified'],
        'tableRowsVerified': course['coverageAudit']['tableRowsVerified'],
        'teachingParagraphsLost': 0, 'written': not args.verify_only,
        'serializedBytes': len(serialize_course(course)),
        'output': str(OUTPUT) if not args.verify_only else None,
    }, ensure_ascii=True))


if __name__ == '__main__':
    main()
