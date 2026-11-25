export const AI_GENERATIVE_MODULES = [
  { title: 'Introduction to Artificial Intelligence', description: 'Start with the meaning of AI and the ideas behind intelligent systems.' },
  { title: 'History and Evolution of Artificial Intelligence', description: 'Follow the developments that shaped the AI systems we use today.' },
  { title: 'Characteristics, Capabilities and Types of Artificial Intelligence', description: 'Understand what different AI systems can do and how they are classified.' },
  { title: 'AI, Human Intelligence and Human-Machine Relationships', description: 'Explore human judgement, machine capabilities and working with AI.' },
  { title: 'Applications of Artificial Intelligence Across Industries and Sectors', description: 'Connect AI concepts with uses across business, education and public life.' },
  { title: 'Benefits, Opportunities, Challenges and Limitations of Artificial Intelligence', description: 'Evaluate opportunities alongside the risks and limits of AI.' },
] as const;

export const AI_GENERATIVE_COURSE = {
  id: 'artificial-intelligence-generative-ai',
  code: 'SGG-AI-GEN-001',
  title: 'Artificial Intelligence and Generative AI',
  shortTitle: 'Understand AI. Make informed decisions.',
  category: 'AI & generative AI',
  faculty: 'Faculty of Digital Technology, Artificial Intelligence and Innovation',
  schoolId: 'artificial-intelligence',
  feeNaira: 20000,
  hours: 'Self-paced learning',
  moduleCount: 6,
  questionCount: 62,
  assessmentDescription: '62 written review questions',
  applicationDescription: '6 assignments and practical activities',
  image: '/courses/ai-generative-learning-v1.webp',
  alt: 'Nigerian instructor explaining artificial intelligence to adult professionals learning together with laptops',
  summary: 'Build a clear understanding of artificial intelligence, generative AI, human-machine relationships and AI applications. Explore the opportunities, challenges and limitations through six connected modules.',
  audience: 'Students, professionals, entrepreneurs, educators, public servants and anyone who wants a grounded introduction to artificial intelligence.',
  outcomes: [
    'Explain the core ideas behind artificial intelligence and generative AI',
    'Recognise the history, characteristics and different types of AI',
    'Understand how human intelligence and AI complement one another',
    'Identify AI applications across industries and sectors',
    'Evaluate AI opportunities, challenges and limitations responsibly',
  ],
} as const;

export const AI_GENERATIVE_COURSE_URL = `/courses/${AI_GENERATIVE_COURSE.id}`;
