export type SeedQuestion =
  | { type: 'mcq'; prompt: string; options: string[]; answer: number; explanation: string }
  | { type: 'true_false'; prompt: string; answer: boolean; explanation: string }
  | { type: 'match'; prompt: string; left: string[]; right: string[]; answer: number[]; explanation: string }
  | { type: 'scramble'; prompt: string; word: string; explanation: string };

export interface SeedQuiz {
  title: string; description: string; subject: string; from: number; to: number; language: 'kn' | 'en';
  kind: 'quiz' | 'practice' | 'daily' | 'puzzle'; questions: SeedQuestion[];
}

export const quizzes: SeedQuiz[] = [
  {
    title: 'Maths Fun: Numbers and Shapes', description: 'Quick questions on tables, fractions and shapes.', subject: 'mathematics', from: 3, to: 6, language: 'en', kind: 'quiz',
    questions: [
      { type: 'mcq', prompt: 'What is 7 x 8?', options: ['54', '56', '64', '48'], answer: 1, explanation: '7 x 8 = 56. A memory trick: 5, 6, 7, 8 gives 56 = 7 x 8.' },
      { type: 'mcq', prompt: 'Which fraction is the biggest?', options: ['1/2', '1/4', '3/4', '1/8'], answer: 2, explanation: '3/4 means three out of four equal parts, which is more than half.' },
      { type: 'true_false', prompt: 'The number 0 is an even number.', answer: true, explanation: 'Zero can be divided by 2 with nothing left over, so it is even.' },
      { type: 'mcq', prompt: 'How many equal sides does a square have?', options: ['2', '3', '4', '5'], answer: 2, explanation: 'A square has four sides and all of them are equal.' },
      { type: 'mcq', prompt: 'What is 100 - 37?', options: ['73', '63', '67', '53'], answer: 1, explanation: '100 - 37 = 63. Check: 63 + 37 = 100.' },
      { type: 'match', prompt: 'Match each shape with its number of sides.', left: ['Triangle', 'Square', 'Pentagon', 'Hexagon'], right: ['6', '4', '3', '5'], answer: [2, 1, 3, 0], explanation: 'Triangle 3, square 4, pentagon 5 and hexagon 6.' },
    ],
  },
  {
    title: 'ಗಣಿತ ಆಟ: ಸಂಖ್ಯೆ ಮತ್ತು ಆಕೃತಿಗಳು', description: 'ಮಗ್ಗಿ, ಭಿನ್ನರಾಶಿ ಮತ್ತು ಆಕೃತಿಗಳ ಬಗ್ಗೆ ಸರಳ ಪ್ರಶ್ನೆಗಳು.', subject: 'mathematics', from: 3, to: 6, language: 'kn', kind: 'quiz',
    questions: [
      { type: 'mcq', prompt: '7 x 8 = ?', options: ['54', '56', '64', '48'], answer: 1, explanation: '7 x 8 = 56.' },
      { type: 'mcq', prompt: 'ಅತಿ ದೊಡ್ಡ ಭಿನ್ನರಾಶಿ ಯಾವುದು?', options: ['1/2', '1/4', '3/4', '1/8'], answer: 2, explanation: '3/4 ಅರ್ಧಕ್ಕಿಂತ ಹೆಚ್ಚು.' },
      { type: 'true_false', prompt: 'ಸೊನ್ನೆ ಒಂದು ಸಮ ಸಂಖ್ಯೆ.', answer: true, explanation: 'ಸೊನ್ನೆಯನ್ನು 2ರಿಂದ ಭಾಗಿಸಿದರೆ ಶೇಷ ಉಳಿಯುವುದಿಲ್ಲ, ಆದ್ದರಿಂದ ಅದು ಸಮ ಸಂಖ್ಯೆ.' },
      { type: 'mcq', prompt: 'ಚೌಕಕ್ಕೆ ಎಷ್ಟು ಸಮ ಬದಿಗಳಿವೆ?', options: ['2', '3', '4', '5'], answer: 2, explanation: 'ಚೌಕಕ್ಕೆ ನಾಲ್ಕು ಬದಿಗಳಿವೆ ಮತ್ತು ಎಲ್ಲವೂ ಸಮ.' },
      { type: 'mcq', prompt: '100 - 37 = ?', options: ['73', '63', '67', '53'], answer: 1, explanation: '100 - 37 = 63. ಪರೀಕ್ಷೆ: 63 + 37 = 100.' },
      { type: 'match', prompt: 'ಆಕೃತಿಗೆ ಅದರ ಬದಿಗಳ ಸಂಖ್ಯೆಯನ್ನು ಹೊಂದಿಸಿ.', left: ['ತ್ರಿಭುಜ', 'ಚೌಕ', 'ಪಂಚಭುಜ', 'ಷಟ್ಭುಜ'], right: ['6', '4', '3', '5'], answer: [2, 1, 3, 0], explanation: 'ತ್ರಿಭುಜಕ್ಕೆ 3, ಚೌಕಕ್ಕೆ 4, ಪಂಚಭುಜಕ್ಕೆ 5, ಷಟ್ಭುಜಕ್ಕೆ 6 ಬದಿಗಳು.' },
    ],
  },
  {
    title: 'Science Explorer: Space and Plants', description: 'Planets, the Sun and how plants live.', subject: 'science', from: 5, to: 8, language: 'en', kind: 'quiz',
    questions: [
      { type: 'mcq', prompt: 'Which planet is known as the red planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], answer: 1, explanation: 'Mars looks red because of iron-rich dust on its surface.' },
      { type: 'true_false', prompt: 'Plants release oxygen during photosynthesis.', answer: true, explanation: 'Leaves make food using sunlight and give out oxygen.' },
      { type: 'mcq', prompt: 'Which part of a plant takes in water from the soil?', options: ['Leaf', 'Flower', 'Root', 'Fruit'], answer: 2, explanation: 'Roots absorb water and hold the plant in the soil.' },
      { type: 'mcq', prompt: 'The Sun is a...', options: ['Planet', 'Star', 'Moon', 'Comet'], answer: 1, explanation: 'The Sun is a star, a giant ball of hot glowing gas.' },
      { type: 'mcq', prompt: 'How many planets are in our solar system?', options: ['7', '8', '9', '10'], answer: 1, explanation: 'There are eight planets, from Mercury to Neptune.' },
      { type: 'match', prompt: 'Match each plant part with its job.', left: ['Root', 'Leaf', 'Stem', 'Flower'], right: ['Makes seeds', 'Carries water', 'Makes food', 'Absorbs water'], answer: [3, 2, 1, 0], explanation: 'Root absorbs water, leaf makes food, stem carries water and flower makes seeds.' },
    ],
  },
  {
    title: 'ವಿಜ್ಞಾನ ಪ್ರಶ್ನೋತ್ತರ: ಸೌರಮಂಡಲ ಮತ್ತು ಸಸ್ಯಗಳು', description: 'ಗ್ರಹಗಳು, ಸೂರ್ಯ ಮತ್ತು ಸಸ್ಯಗಳ ಬಗ್ಗೆ ಪ್ರಶ್ನೆಗಳು.', subject: 'science', from: 4, to: 8, language: 'kn', kind: 'quiz',
    questions: [
      { type: 'mcq', prompt: 'ಕೆಂಪು ಗ್ರಹ ಎಂದು ಯಾವ ಗ್ರಹವನ್ನು ಕರೆಯುತ್ತಾರೆ?', options: ['ಶುಕ್ರ', 'ಮಂಗಳ', 'ಗುರು', 'ಶನಿ'], answer: 1, explanation: 'ಮಂಗಳ ಗ್ರಹದ ಮೇಲ್ಮೈ ಕೆಂಪಾಗಿ ಕಾಣುತ್ತದೆ.' },
      { type: 'true_false', prompt: 'ಸಸ್ಯಗಳು ಆಹಾರ ತಯಾರಿಸುವಾಗ ಆಮ್ಲಜನಕವನ್ನು ಬಿಡುಗಡೆ ಮಾಡುತ್ತವೆ.', answer: true, explanation: 'ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆಯಲ್ಲಿ ಆಮ್ಲಜನಕ ಹೊರಬರುತ್ತದೆ.' },
      { type: 'mcq', prompt: 'ಸೂರ್ಯ ಒಂದು...', options: ['ಗ್ರಹ', 'ನಕ್ಷತ್ರ', 'ಉಪಗ್ರಹ', 'ಧೂಮಕೇತು'], answer: 1, explanation: 'ಸೂರ್ಯ ಒಂದು ನಕ್ಷತ್ರ.' },
      { type: 'mcq', prompt: 'ನಮ್ಮ ಸೌರಮಂಡಲದಲ್ಲಿ ಎಷ್ಟು ಗ್ರಹಗಳಿವೆ?', options: ['7', '8', '9', '10'], answer: 1, explanation: 'ಬುಧದಿಂದ ನೆಪ್ಚೂನ್ವರೆಗೆ ಎಂಟು ಗ್ರಹಗಳಿವೆ.' },
      { type: 'mcq', prompt: 'ಚಂದ್ರ ಭೂಮಿಯ...', options: ['ಗ್ರಹ', 'ನೈಸರ್ಗಿಕ ಉಪಗ್ರಹ', 'ನಕ್ಷತ್ರ', 'ಧೂಮಕೇತು'], answer: 1, explanation: 'ಚಂದ್ರ ಭೂಮಿಯ ಸುತ್ತ ತಿರುಗುವ ನೈಸರ್ಗಿಕ ಉಪಗ್ರಹ.' },
    ],
  },
  {
    title: 'Daily Quiz: Karnataka and India', description: 'Five quick questions about our state and country.', subject: 'general-knowledge', from: 4, to: 10, language: 'en', kind: 'daily',
    questions: [
      { type: 'mcq', prompt: 'What is the capital of Karnataka?', options: ['Mysuru', 'Bengaluru', 'Hubballi', 'Mangaluru'], answer: 1, explanation: 'Bengaluru is the capital of Karnataka.' },
      { type: 'mcq', prompt: 'Which is the national bird of India?', options: ['Parrot', 'Crow', 'Peacock', 'Sparrow'], answer: 2, explanation: 'The peacock is the national bird of India.' },
      { type: 'true_false', prompt: 'Hampi is a UNESCO World Heritage Site.', answer: true, explanation: 'The ruins at Hampi are listed as a World Heritage Site.' },
      { type: 'mcq', prompt: 'The Krishnaraja Sagara (KRS) dam is built on which river?', options: ['Krishna', 'Tungabhadra', 'Kaveri', 'Sharavathi'], answer: 2, explanation: 'KRS dam is on the river Kaveri near Mysuru.' },
      { type: 'mcq', prompt: 'Kannada Rajyotsava is celebrated on...', options: ['26 January', '15 August', '1 November', '2 October'], answer: 2, explanation: '1 November marks the day Kannada-speaking regions were united in 1956.' },
    ],
  },
  {
    title: 'ದಿನದ ರಸಪ್ರಶ್ನೆ: ಕರ್ನಾಟಕ ಮತ್ತು ಭಾರತ', description: 'ನಮ್ಮ ರಾಜ್ಯ ಮತ್ತು ದೇಶದ ಬಗ್ಗೆ ಐದು ಸರಳ ಪ್ರಶ್ನೆಗಳು.', subject: 'general-knowledge', from: 4, to: 10, language: 'kn', kind: 'daily',
    questions: [
      { type: 'mcq', prompt: 'ಕರ್ನಾಟಕದ ರಾಜಧಾನಿ ಯಾವುದು?', options: ['ಮೈಸೂರು', 'ಬೆಂಗಳೂರು', 'ಹುಬ್ಬಳ್ಳಿ', 'ಮಂಗಳೂರು'], answer: 1, explanation: 'ಬೆಂಗಳೂರು ಕರ್ನಾಟಕದ ರಾಜಧಾನಿ.' },
      { type: 'mcq', prompt: 'ಭಾರತದ ರಾಷ್ಟ್ರೀಯ ಪಕ್ಷಿ ಯಾವುದು?', options: ['ಗಿಳಿ', 'ಕಾಗೆ', 'ನವಿಲು', 'ಗುಬ್ಬಚ್ಚಿ'], answer: 2, explanation: 'ನವಿಲು ಭಾರತದ ರಾಷ್ಟ್ರೀಯ ಪಕ್ಷಿ.' },
      { type: 'true_false', prompt: 'ಹಂಪಿ ಒಂದು ವಿಶ್ವ ಪಾರಂಪರಿಕ ತಾಣ.', answer: true, explanation: 'ಹಂಪಿಯ ಅವಶೇಷಗಳು ವಿಶ್ವ ಪಾರಂಪರಿಕ ತಾಣದ ಪಟ್ಟಿಯಲ್ಲಿವೆ.' },
      { type: 'mcq', prompt: 'ಕೃಷ್ಣರಾಜ ಸಾಗರ ಅಣೆಕಟ್ಟನ್ನು ಯಾವ ನದಿಗೆ ಕಟ್ಟಲಾಗಿದೆ?', options: ['ಕೃಷ್ಣಾ', 'ತುಂಗಭದ್ರಾ', 'ಕಾವೇರಿ', 'ಶರಾವತಿ'], answer: 2, explanation: 'ಕೆಆರ್ಎಸ್ ಅಣೆಕಟ್ಟು ಕಾವೇರಿ ನದಿಗೆ ಕಟ್ಟಲಾಗಿದೆ.' },
      { type: 'mcq', prompt: 'ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವವನ್ನು ಯಾವಾಗ ಆಚರಿಸುತ್ತಾರೆ?', options: ['ಜನವರಿ 26', 'ಆಗಸ್ಟ್ 15', 'ನವೆಂಬರ್ 1', 'ಅಕ್ಟೋಬರ್ 2'], answer: 2, explanation: 'ನವೆಂಬರ್ 1ರಂದು ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವ ಆಚರಿಸುತ್ತೇವೆ.' },
    ],
  },
  {
    title: 'Daily Quiz: Fun Science', description: 'Five fun questions about the world around us.', subject: 'science', from: 4, to: 10, language: 'en', kind: 'daily',
    questions: [
      { type: 'mcq', prompt: 'How many legs does an insect have?', options: ['4', '6', '8', '10'], answer: 1, explanation: 'All insects have six legs.' },
      { type: 'true_false', prompt: 'The Moon makes its own light.', answer: false, explanation: 'The Moon only reflects light from the Sun.' },
      { type: 'mcq', prompt: 'Which gas do we need to breathe to live?', options: ['Oxygen', 'Hydrogen', 'Helium', 'Nitrogen'], answer: 0, explanation: 'Our body uses oxygen from the air.' },
      { type: 'mcq', prompt: 'Which is the largest planet in our solar system?', options: ['Earth', 'Saturn', 'Jupiter', 'Neptune'], answer: 2, explanation: 'Jupiter is the biggest planet.' },
      { type: 'mcq', prompt: 'Water freezes into ice at about...', options: ['0 degrees Celsius', '50 degrees Celsius', '100 degrees Celsius', '-50 degrees Celsius'], answer: 0, explanation: 'Water freezes at 0 degrees Celsius and boils at 100.' },
    ],
  },
  {
    title: 'Match the Animal Homes', description: 'A matching puzzle for little learners.', subject: 'environmental-studies', from: 1, to: 5, language: 'en', kind: 'puzzle',
    questions: [
      { type: 'match', prompt: 'Match each animal with its home.', left: ['Lion', 'Bird', 'Bee', 'Horse'], right: ['Stable', 'Hive', 'Den', 'Nest'], answer: [2, 3, 1, 0], explanation: 'A lion lives in a den, a bird in a nest, a bee in a hive and a horse in a stable.' },
      { type: 'match', prompt: 'Match each food with where it comes from.', left: ['Milk', 'Honey', 'Egg', 'Wool'], right: ['Hen', 'Sheep', 'Cow', 'Bee'], answer: [2, 3, 0, 1], explanation: 'Milk comes from cows, honey from bees, eggs from hens and wool from sheep.' },
    ],
  },
  {
    title: 'Word Scramble', description: 'Unscramble the letters to find the school word.', subject: 'english', from: 3, to: 8, language: 'en', kind: 'puzzle',
    questions: [
      { type: 'scramble', prompt: 'A clear liquid we drink every day.', word: 'WATER', explanation: 'The word is WATER.' },
      { type: 'scramble', prompt: 'A green living thing that grows in soil.', word: 'PLANT', explanation: 'The word is PLANT.' },
      { type: 'scramble', prompt: 'The planet we live on.', word: 'EARTH', explanation: 'The word is EARTH.' },
      { type: 'scramble', prompt: 'The place where you learn with your friends.', word: 'SCHOOL', explanation: 'The word is SCHOOL.' },
      { type: 'scramble', prompt: 'A place full of books.', word: 'LIBRARY', explanation: 'The word is LIBRARY.' },
    ],
  },
  {
    title: 'Algebra Practice: Linear Equations', description: 'Practise solving simple equations.', subject: 'mathematics', from: 8, to: 10, language: 'en', kind: 'practice',
    questions: [
      { type: 'mcq', prompt: 'Solve: x + 5 = 12', options: ['5', '6', '7', '8'], answer: 2, explanation: 'x = 12 - 5 = 7.' },
      { type: 'mcq', prompt: 'Solve: 2x = 18', options: ['8', '9', '10', '12'], answer: 1, explanation: 'Divide both sides by 2: x = 9.' },
      { type: 'mcq', prompt: 'Solve: 3x - 4 = 11', options: ['3', '4', '5', '6'], answer: 2, explanation: 'Add 4: 3x = 15. Divide by 3: x = 5.' },
      { type: 'true_false', prompt: 'If x = 3, then 2x + 1 = 7.', answer: true, explanation: '2(3) + 1 = 6 + 1 = 7.' },
      { type: 'mcq', prompt: 'The sum of two consecutive numbers is 25. What is the smaller number?', options: ['11', '12', '13', '10'], answer: 1, explanation: 'x + (x + 1) = 25 gives 2x = 24, so x = 12.' },
    ],
  },
  {
    title: 'Karnataka History Challenge', description: 'Kings, temples and heroes of Karnataka.', subject: 'history-culture', from: 6, to: 10, language: 'en', kind: 'quiz',
    questions: [
      { type: 'mcq', prompt: 'Which dynasty built the temples at Belur and Halebidu?', options: ['Hoysalas', 'Kadambas', 'Rashtrakutas', 'Wodeyars'], answer: 0, explanation: 'The Hoysalas built these beautifully carved temples.' },
      { type: 'mcq', prompt: 'Hampi was the capital of which empire?', options: ['Chalukya', 'Vijayanagara', 'Maurya', 'Gupta'], answer: 1, explanation: 'Hampi was the capital of the Vijayanagara empire.' },
      { type: 'mcq', prompt: 'Which king of Vijayanagara was a patron of Tenali Rama?', options: ['Pulakeshi II', 'Krishnadevaraya', 'Amoghavarsha', 'Tipu Sultan'], answer: 1, explanation: 'Tenali Rama was a poet in the court of Krishnadevaraya.' },
      { type: 'true_false', prompt: 'Mysuru Dasara is celebrated for ten days.', answer: true, explanation: 'Dasara is a ten-day festival ending with the Jamboo Savari.' },
      { type: 'mcq', prompt: 'Rani Chennamma of Kittur fought against...', options: ['The Mughals', 'The British East India Company', 'The Marathas', 'The Portuguese'], answer: 1, explanation: 'She led an uprising against the British East India Company in 1824.' },
    ],
  },
  {
    title: 'Computer Basics Quiz', description: 'Hardware, software and staying safe online.', subject: 'computer-science', from: 5, to: 8, language: 'en', kind: 'quiz',
    questions: [
      { type: 'mcq', prompt: 'Which of these is an input device?', options: ['Monitor', 'Printer', 'Keyboard', 'Speaker'], answer: 2, explanation: 'A keyboard sends information into the computer.' },
      { type: 'true_false', prompt: 'A monitor is an output device.', answer: true, explanation: 'A monitor shows the results from the computer.' },
      { type: 'mcq', prompt: 'The CPU is called the ____ of the computer.', options: ['Heart', 'Brain', 'Eye', 'Hand'], answer: 1, explanation: 'The CPU does the thinking and calculating.' },
      { type: 'mcq', prompt: 'Which of these is hardware?', options: ['Mouse', 'A game', 'A drawing program', 'A website'], answer: 0, explanation: 'Hardware can be touched. The mouse is hardware.' },
      { type: 'true_false', prompt: 'It is safe to share your password with friends.', answer: false, explanation: 'Never share your password. Keep it secret even from friends.' },
    ],
  },
];

export const facts: { text_kn: string; text_en: string; topic: string }[] = [
  { topic: 'nature', text_en: 'Honey never spoils. Edible honey has been found in very old tombs.', text_kn: 'ಜೇನುತುಪ್ಪ ಎಂದಿಗೂ ಕೆಡುವುದಿಲ್ಲ. ಬಹಳ ಹಳೆಯ ಸಮಾಧಿಗಳಲ್ಲಿಯೂ ತಿನ್ನಲು ಯೋಗ್ಯವಾದ ಜೇನುತುಪ್ಪ ಸಿಕ್ಕಿದೆ.' },
  { topic: 'nature', text_en: 'An octopus has three hearts.', text_kn: 'ಆಕ್ಟೋಪಸ್ಗೆ ಮೂರು ಹೃದಯಗಳಿವೆ.' },
  { topic: 'nature', text_en: 'Butterflies taste with their feet.', text_kn: 'ಚಿಟ್ಟೆಗಳು ತಮ್ಮ ಕಾಲುಗಳಿಂದ ರುಚಿ ನೋಡುತ್ತವೆ.' },
  { topic: 'karnataka', text_en: 'Jog Falls in Karnataka is one of the highest waterfalls in India.', text_kn: 'ಕರ್ನಾಟಕದ ಜೋಗ ಜಲಪಾತ ಭಾರತದ ಅತಿ ಎತ್ತರದ ಜಲಪಾತಗಳಲ್ಲಿ ಒಂದು.' },
  { topic: 'karnataka', text_en: 'The ruins of Hampi are a UNESCO World Heritage Site.', text_kn: 'ಹಂಪಿಯ ಅವಶೇಷಗಳು ಯುನೆಸ್ಕೋ ವಿಶ್ವ ಪಾರಂಪರಿಕ ತಾಣ.' },
  { topic: 'karnataka', text_en: 'Kannada Rajyotsava is celebrated on 1 November every year.', text_kn: 'ಪ್ರತಿ ವರ್ಷ ನವೆಂಬರ್ 1ರಂದು ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವ ಆಚರಿಸುತ್ತೇವೆ.' },
  { topic: 'karnataka', text_en: 'The Kannada alphabet in the traditional varnamale has 49 letters.', text_kn: 'ಕನ್ನಡ ವರ್ಣಮಾಲೆಯಲ್ಲಿ 49 ಅಕ್ಷರಗಳಿವೆ.' },
  { topic: 'space', text_en: 'A day on Venus is longer than a year on Venus.', text_kn: 'ಶುಕ್ರ ಗ್ರಹದಲ್ಲಿ ಒಂದು ದಿನ ಅದರ ಒಂದು ವರ್ಷಕ್ಕಿಂತ ದೀರ್ಘ.' },
  { topic: 'space', text_en: 'Light travels about 3 lakh kilometres in one second.', text_kn: 'ಬೆಳಕು ಒಂದು ಸೆಕೆಂಡಿನಲ್ಲಿ ಸುಮಾರು 3 ಲಕ್ಷ ಕಿಲೋಮೀಟರ್ ಚಲಿಸುತ್ತದೆ.' },
  { topic: 'space', text_en: 'Earth is the only planet we know that has life.', text_kn: 'ಜೀವಿಗಳಿರುವುದು ನಮಗೆ ತಿಳಿದಿರುವ ಏಕೈಕ ಗ್ರಹ ಭೂಮಿ.' },
  { topic: 'body', text_en: 'An adult human body has 206 bones.', text_kn: 'ವಯಸ್ಕ ಮನುಷ್ಯನ ದೇಹದಲ್ಲಿ 206 ಮೂಳೆಗಳಿರುತ್ತವೆ.' },
  { topic: 'india', text_en: 'The banyan is the national tree of India and the peacock is the national bird.', text_kn: 'ಆಲದ ಮರ ಭಾರತದ ರಾಷ್ಟ್ರೀಯ ವೃಕ್ಷ ಮತ್ತು ನವಿಲು ರಾಷ್ಟ್ರೀಯ ಪಕ್ಷಿ.' },
  { topic: 'india', text_en: 'Engineers\' Day is celebrated on 15 September in memory of Sir M. Visvesvaraya.', text_kn: 'ಸರ್ ಎಂ. ವಿಶ್ವೇಶ್ವರಯ್ಯನವರ ನೆನಪಿಗಾಗಿ ಸೆಪ್ಟೆಂಬರ್ 15ರಂದು ಎಂಜಿನಿಯರ್ಗಳ ದಿನ ಆಚರಿಸುತ್ತೇವೆ.' },
  { topic: 'culture', text_en: 'Mysuru Dasara is celebrated for ten days with a grand procession.', text_kn: 'ಮೈಸೂರು ದಸರಾ ಹತ್ತು ದಿನಗಳ ಕಾಲ ವೈಭವದ ಮೆರವಣಿಗೆಯೊಂದಿಗೆ ನಡೆಯುತ್ತದೆ.' },
  { topic: 'nature', text_en: 'The cheetah is the fastest land animal.', text_kn: 'ಚೀತಾ ಭೂಮಿಯ ಮೇಲಿನ ಅತಿ ವೇಗದ ಪ್ರಾಣಿ.' },
];
