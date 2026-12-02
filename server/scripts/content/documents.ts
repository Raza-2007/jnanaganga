import type { Block } from '../lib/pdf';

export interface DocVariant { lang: 'kn' | 'en'; title: string; subtitle: string; description: string; blocks: Block[] }
export interface DocDef {
  slug: string; subject: string; type: 'pdf_book' | 'pdf_notes' | 'presentation' | 'worksheet';
  from: number; to: number; author: string; collections: string[]; color?: string; landscape?: boolean; variants: DocVariant[];
}

export const documents: DocDef[] = [
  // ---------------------------------------------------------------- MATHEMATICS
  {
    slug: 'fractions', subject: 'mathematics', type: 'pdf_notes', from: 5, to: 7, author: 'Jnanaganga Team', collections: ['project-help'], color: '#2f9e5b',
    variants: [
      {
        lang: 'en', title: 'Fractions Made Easy', subtitle: 'Class 5-7 · Mathematics notes',
        description: 'Learn what fractions are and how to add them, using roti and chocolate bar examples.',
        blocks: [
          { h: 'What is a fraction?', p: 'A fraction shows a part of a whole. If a roti is cut into 4 equal pieces and you eat 1 piece, you have eaten 1/4 (one-fourth) of the roti.' },
          { list: ['The number on top is the numerator. It tells how many parts we take.', 'The number at the bottom is the denominator. It tells how many equal parts make the whole.'] },
          { h: 'Kinds of fractions', table: [['Kind', 'Example', 'Meaning'], ['Proper', '3/4', 'Numerator is smaller than denominator'], ['Improper', '5/3', 'Numerator is bigger than denominator'], ['Mixed', '1 2/3', 'A whole number and a fraction together']] },
          { h: 'Adding fractions', p: 'When denominators are the same, add the numerators and keep the denominator: 2/7 + 3/7 = 5/7.' },
          { p: 'When denominators are different, make them equal first: 1/2 + 1/3 = 3/6 + 2/6 = 5/6.' },
          { note: 'Tip: always make the denominators equal before adding or subtracting.' },
          { h: 'Practice', list: ['1/5 + 2/5 = ?', '3/4 - 1/4 = ?', '1/2 + 1/4 = ?', 'Write 7/4 as a mixed fraction.'] },
        ],
      },
      {
        lang: 'kn', title: 'ಭಿನ್ನರಾಶಿಗಳು ಸುಲಭವಾಗಿ', subtitle: '5-7ನೇ ತರಗತಿ · ಗಣಿತ ಟಿಪ್ಪಣಿ',
        description: 'ಭಿನ್ನರಾಶಿ ಎಂದರೇನು ಮತ್ತು ಅವನ್ನು ಕೂಡಿಸುವುದು ಹೇಗೆ ಎಂದು ರೊಟ್ಟಿಯ ಉದಾಹರಣೆಯೊಂದಿಗೆ ತಿಳಿಯಿರಿ.',
        blocks: [
          { h: 'ಭಿನ್ನರಾಶಿ ಎಂದರೇನು?', p: 'ಭಿನ್ನರಾಶಿ ಎಂದರೆ ಒಂದು ಪೂರ್ಣ ವಸ್ತುವಿನ ಒಂದು ಭಾಗ. ಒಂದು ರೊಟ್ಟಿಯನ್ನು 4 ಸಮ ಭಾಗ ಮಾಡಿ ಒಂದು ಭಾಗ ತಿಂದರೆ, ನೀವು ರೊಟ್ಟಿಯ 1/4 ಭಾಗ ತಿಂದಂತೆ.' },
          { list: ['ಮೇಲಿನ ಸಂಖ್ಯೆಗೆ ಅಂಶ ಎನ್ನುತ್ತಾರೆ. ನಾವು ಎಷ್ಟು ಭಾಗ ತೆಗೆದುಕೊಂಡೆವು ಎಂದು ಅದು ಹೇಳುತ್ತದೆ.', 'ಕೆಳಗಿನ ಸಂಖ್ಯೆಗೆ ಛೇದ ಎನ್ನುತ್ತಾರೆ. ಪೂರ್ಣ ವಸ್ತುವನ್ನು ಎಷ್ಟು ಸಮ ಭಾಗ ಮಾಡಲಾಗಿದೆ ಎಂದು ಅದು ಹೇಳುತ್ತದೆ.'] },
          { h: 'ಭಿನ್ನರಾಶಿ ಕೂಡಿಸುವುದು', p: 'ಛೇದ ಒಂದೇ ಇದ್ದರೆ ಅಂಶಗಳನ್ನು ಕೂಡಿಸಿ, ಛೇದವನ್ನು ಹಾಗೆಯೇ ಬರೆಯಿರಿ: 2/7 + 3/7 = 5/7.' },
          { p: 'ಛೇದಗಳು ಬೇರೆ ಇದ್ದರೆ ಮೊದಲು ಅವನ್ನು ಸಮಾನ ಮಾಡಿ: 1/2 + 1/3 = 3/6 + 2/6 = 5/6.' },
          { note: 'ನೆನಪಿಡಿ: ಕೂಡಿಸುವ ಮೊದಲು ಛೇದಗಳನ್ನು ಸಮಾನ ಮಾಡಿ.' },
          { h: 'ಅಭ್ಯಾಸ', list: ['1/5 + 2/5 = ?', '3/4 - 1/4 = ?', '1/2 + 1/4 = ?'] },
        ],
      },
    ],
  },
  {
    slug: 'tables', subject: 'mathematics', type: 'worksheet', from: 2, to: 5, author: 'Jnanaganga Team', collections: ['exam-awareness'], color: '#f59e0b',
    variants: [
      {
        lang: 'en', title: 'Multiplication Tables and Tricks', subtitle: 'Class 2-5 · Practice worksheet',
        description: 'Tables from 2 to 10 with easy tricks and a practice sheet.',
        blocks: [
          { h: 'Tables to remember', table: [['x', '2', '3', '4', '5'], ['1', '2', '3', '4', '5'], ['2', '4', '6', '8', '10'], ['3', '6', '9', '12', '15'], ['4', '8', '12', '16', '20'], ['5', '10', '15', '20', '25'], ['6', '12', '18', '24', '30'], ['7', '14', '21', '28', '35'], ['8', '16', '24', '32', '40'], ['9', '18', '27', '36', '45'], ['10', '20', '30', '40', '50']] },
          { h: 'Easy tricks', list: ['Table of 5: multiply by 10 and take half. 5 x 6 = half of 60 = 30.', 'Table of 9: the digits of the answer always add up to 9. 9 x 4 = 36, and 3 + 6 = 9.', 'Table of 10: just add a zero. 10 x 7 = 70.'] },
          { h: 'Practice', list: ['6 x 7 = ?', '8 x 4 = ?', '9 x 5 = ?', '4 x 12 = ?', 'There are 6 rows of 8 desks. How many desks are there?'] },
          { note: 'Try to finish this sheet in 5 minutes, then check with a friend.' },
        ],
      },
      {
        lang: 'kn', title: 'ಗುಣಾಕಾರ ಮಗ್ಗಿ ಮತ್ತು ಸುಲಭ ವಿಧಾನ', subtitle: '2-5ನೇ ತರಗತಿ · ಅಭ್ಯಾಸ ಹಾಳೆ',
        description: 'ಮಗ್ಗಿಗಳನ್ನು ನೆನಪಿನಲ್ಲಿಡಲು ಸುಲಭ ವಿಧಾನಗಳು ಮತ್ತು ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳು.',
        blocks: [
          { h: 'ಮಗ್ಗಿಗಳು', table: [['x', '2', '3', '4', '5'], ['2', '4', '6', '8', '10'], ['3', '6', '9', '12', '15'], ['4', '8', '12', '16', '20'], ['5', '10', '15', '20', '25'], ['6', '12', '18', '24', '30']] },
          { h: 'ಸುಲಭ ವಿಧಾನಗಳು', list: ['5ರ ಮಗ್ಗಿ: 10ರಿಂದ ಗುಣಿಸಿ ಅರ್ಧ ಮಾಡಿ. 5 x 6 = 60ರ ಅರ್ಧ = 30.', '9ರ ಮಗ್ಗಿ: ಉತ್ತರದ ಅಂಕಿಗಳ ಮೊತ್ತ ಯಾವಾಗಲೂ 9 ಆಗಿರುತ್ತದೆ. 9 x 4 = 36, 3 + 6 = 9.', '10ರ ಮಗ್ಗಿ: ಕೊನೆಗೆ ಒಂದು ಸೊನ್ನೆ ಸೇರಿಸಿ. 10 x 7 = 70.'] },
          { h: 'ಅಭ್ಯಾಸ', list: ['6 x 7 = ?', '8 x 4 = ?', '9 x 5 = ?', 'ಒಂದು ತರಗತಿಯಲ್ಲಿ 6 ಸಾಲುಗಳಿವೆ. ಪ್ರತಿ ಸಾಲಿನಲ್ಲಿ 8 ಬೆಂಚುಗಳಿವೆ. ಒಟ್ಟು ಎಷ್ಟು ಬೆಂಚುಗಳು?'] },
        ],
      },
    ],
  },
  {
    slug: 'geometry', subject: 'mathematics', type: 'pdf_notes', from: 6, to: 8, author: 'Jnanaganga Team', collections: [], color: '#0ea5e9',
    variants: [{
      lang: 'en', title: 'Geometry Basics: Angles and Shapes', subtitle: 'Class 6-8 · Mathematics notes',
      description: 'Types of angles, the angle sum of a triangle and common shapes at a glance.',
      blocks: [
        { h: 'Types of angles', table: [['Angle', 'Size', 'Example'], ['Acute', 'Less than 90 degrees', 'Tip of a pencil'], ['Right', 'Exactly 90 degrees', 'Corner of a notebook'], ['Obtuse', 'More than 90, less than 180', 'A wide-open door'], ['Straight', 'Exactly 180 degrees', 'A straight line'], ['Reflex', 'More than 180 degrees', 'The outer side of a clock hand turn']] },
        { h: 'Triangles', p: 'The three angles of any triangle always add up to 180 degrees. If two angles are 50 and 60 degrees, the third is 180 - 110 = 70 degrees.' },
        { h: 'Common shapes', table: [['Shape', 'Sides', 'Fact'], ['Triangle', '3', 'Angle sum is 180'], ['Square', '4', 'All sides equal, four right angles'], ['Rectangle', '4', 'Opposite sides equal'], ['Pentagon', '5', 'Five sides and five angles'], ['Hexagon', '6', 'A honeycomb cell is a hexagon']] },
        { note: 'Look around the classroom and find one example of each type of angle.' },
      ],
    }],
  },
  {
    slug: 'linear-equations', subject: 'mathematics', type: 'pdf_notes', from: 8, to: 10, author: 'Jnanaganga Team', collections: ['exam-awareness'], color: '#2f9e5b',
    variants: [
      {
        lang: 'en', title: 'Algebra: Solving Linear Equations', subtitle: 'Class 8-10 · Mathematics notes',
        description: 'Balance method for solving equations with one unknown, with worked examples.',
        blocks: [
          { h: 'The balance idea', p: 'An equation is like a weighing balance. Whatever you do on one side, do on the other side too, and it stays balanced.' },
          { h: 'Example 1', p: 'Solve x + 7 = 15. Subtract 7 from both sides: x = 15 - 7 = 8.' },
          { h: 'Example 2', p: 'Solve 3x - 4 = 11. Add 4 to both sides: 3x = 15. Divide both sides by 3: x = 5.' },
          { h: 'Check your answer', p: 'Put x = 5 back in 3x - 4: 3(5) - 4 = 11. It matches, so x = 5 is correct.' },
          { h: 'Word problem', p: 'Ravi is 4 years older than his sister. Together their ages add up to 24. Let the sister be x years old. Then x + (x + 4) = 24, so 2x = 20 and x = 10. The sister is 10 and Ravi is 14.' },
          { h: 'Practice', list: ['2x + 5 = 17', '5x - 3 = 2x + 9', 'The sum of three consecutive numbers is 48. Find them.'] },
        ],
      },
      {
        lang: 'kn', title: 'ಬೀಜಗಣಿತ: ಸರಳ ಸಮೀಕರಣಗಳು', subtitle: '8-10ನೇ ತರಗತಿ · ಗಣಿತ ಟಿಪ್ಪಣಿ',
        description: 'ತಕ್ಕಡಿಯ ಉದಾಹರಣೆಯೊಂದಿಗೆ ಸರಳ ಸಮೀಕರಣಗಳನ್ನು ಬಿಡಿಸುವ ವಿಧಾನ.',
        blocks: [
          { h: 'ತಕ್ಕಡಿಯ ಕಲ್ಪನೆ', p: 'ಸಮೀಕರಣ ಎಂದರೆ ತಕ್ಕಡಿಯಂತೆ. ಒಂದು ಬದಿಗೆ ಏನು ಮಾಡುತ್ತೇವೆಯೋ ಅದನ್ನೇ ಇನ್ನೊಂದು ಬದಿಗೂ ಮಾಡಿದರೆ ತಕ್ಕಡಿ ಸಮತೋಲನದಲ್ಲಿರುತ್ತದೆ.' },
          { h: 'ಉದಾಹರಣೆ 1', p: 'x + 7 = 15 ಅನ್ನು ಬಿಡಿಸಿ. ಎರಡೂ ಬದಿಯಿಂದ 7 ಕಳೆಯಿರಿ: x = 15 - 7 = 8.' },
          { h: 'ಉದಾಹರಣೆ 2', p: '3x - 4 = 11 ಅನ್ನು ಬಿಡಿಸಿ. ಎರಡೂ ಬದಿಗೆ 4 ಕೂಡಿಸಿ: 3x = 15. ಎರಡೂ ಬದಿಯನ್ನು 3ರಿಂದ ಭಾಗಿಸಿ: x = 5.' },
          { h: 'ಉತ್ತರ ಪರೀಕ್ಷಿಸಿ', p: 'x = 5 ಅನ್ನು 3x - 4ರಲ್ಲಿ ಹಾಕಿ: 3(5) - 4 = 11. ಸರಿಹೊಂದುತ್ತದೆ, ಆದ್ದರಿಂದ x = 5 ಸರಿಯಾದ ಉತ್ತರ.' },
          { h: 'ಅಭ್ಯಾಸ', list: ['2x + 5 = 17', '5x - 3 = 2x + 9'] },
        ],
      },
    ],
  },
  // ---------------------------------------------------------------- SCIENCE
  {
    slug: 'solar-system', subject: 'science', type: 'pdf_book', from: 4, to: 7, author: 'Jnanaganga Team', collections: ['project-help'], color: '#6366f1',
    variants: [
      {
        lang: 'en', title: 'Our Solar System', subtitle: 'Class 4-7 · Science picture book',
        description: 'A tour of the Sun, the eight planets and the Moon with simple facts to remember.',
        blocks: [
          { h: 'The Sun, our star', p: 'The Sun is a star at the centre of our solar system. It gives us light and heat. Everything in the solar system moves around it.' },
          { h: 'The eight planets', table: [['Order', 'Planet', 'Easy fact'], ['1', 'Mercury', 'Closest to the Sun and the smallest planet'], ['2', 'Venus', 'The hottest planet'], ['3', 'Earth', 'The only planet we know that has life'], ['4', 'Mars', 'Called the red planet'], ['5', 'Jupiter', 'The biggest planet'], ['6', 'Saturn', 'Famous for its bright rings'], ['7', 'Uranus', 'Spins tilted on its side'], ['8', 'Neptune', 'The farthest planet from the Sun']] },
          { h: 'Earth and the Moon', p: 'Earth takes about 365 days to go once around the Sun. That is one year. The Moon is Earth\'s natural satellite and goes around the Earth.' },
          { note: 'Memory trick: My Very Educated Mother Just Served Us Noodles (Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune).' },
        ],
      },
      {
        lang: 'kn', title: 'ನಮ್ಮ ಸೌರಮಂಡಲ', subtitle: '4-7ನೇ ತರಗತಿ · ವಿಜ್ಞಾನ ಚಿತ್ರ ಪುಸ್ತಕ',
        description: 'ಸೂರ್ಯ, ಎಂಟು ಗ್ರಹಗಳು ಮತ್ತು ಚಂದ್ರನ ಬಗ್ಗೆ ಸರಳ ಮಾಹಿತಿ.',
        blocks: [
          { h: 'ಸೂರ್ಯ, ನಮ್ಮ ನಕ್ಷತ್ರ', p: 'ಸೂರ್ಯ ನಮ್ಮ ಸೌರಮಂಡಲದ ಕೇಂದ್ರದಲ್ಲಿರುವ ನಕ್ಷತ್ರ. ಅದು ನಮಗೆ ಬೆಳಕು ಮತ್ತು ಶಾಖ ನೀಡುತ್ತದೆ. ಎಲ್ಲಾ ಗ್ರಹಗಳು ಸೂರ್ಯನ ಸುತ್ತ ತಿರುಗುತ್ತವೆ.' },
          { h: 'ಎಂಟು ಗ್ರಹಗಳು', table: [['ಕ್ರಮ', 'ಗ್ರಹ', 'ವಿಶೇಷ'], ['1', 'ಬುಧ', 'ಸೂರ್ಯನಿಗೆ ಹತ್ತಿರ, ಅತಿ ಚಿಕ್ಕ ಗ್ರಹ'], ['2', 'ಶುಕ್ರ', 'ಅತಿ ಬಿಸಿಯಾದ ಗ್ರಹ'], ['3', 'ಭೂಮಿ', 'ಜೀವಿಗಳಿರುವ ಏಕೈಕ ಗ್ರಹ'], ['4', 'ಮಂಗಳ', 'ಕೆಂಪು ಗ್ರಹ'], ['5', 'ಗುರು', 'ಅತಿ ದೊಡ್ಡ ಗ್ರಹ'], ['6', 'ಶನಿ', 'ಸುಂದರ ಉಂಗುರಗಳಿವೆ'], ['7', 'ಯುರೇನಸ್', 'ಒಂದು ಬದಿಗೆ ಬಾಗಿ ತಿರುಗುತ್ತದೆ'], ['8', 'ನೆಪ್ಚೂನ್', 'ಸೂರ್ಯನಿಂದ ಅತಿ ದೂರದ ಗ್ರಹ']] },
          { h: 'ಭೂಮಿ ಮತ್ತು ಚಂದ್ರ', p: 'ಭೂಮಿ ಸೂರ್ಯನ ಸುತ್ತ ಒಂದು ಸುತ್ತು ಹಾಕಲು ಸುಮಾರು 365 ದಿನ ಬೇಕು. ಅದೇ ಒಂದು ವರ್ಷ. ಚಂದ್ರ ಭೂಮಿಯ ಸುತ್ತ ತಿರುಗುವ ನೈಸರ್ಗಿಕ ಉಪಗ್ರಹ.' },
        ],
      },
    ],
  },
  {
    slug: 'photosynthesis', subject: 'science', type: 'pdf_notes', from: 5, to: 8, author: 'Jnanaganga Team', collections: ['environment'], color: '#2f9e5b',
    variants: [
      {
        lang: 'en', title: 'Plants and Photosynthesis', subtitle: 'Class 5-8 · Science notes',
        description: 'How green leaves make food using sunlight, and why plants matter to us.',
        blocks: [
          { h: 'How plants make food', p: 'Green leaves contain chlorophyll. Using sunlight, water from the soil and carbon dioxide from the air, leaves make food (sugar) and release oxygen. This process is called photosynthesis.' },
          { h: 'Parts of a plant', table: [['Part', 'Job'], ['Root', 'Holds the plant and takes in water'], ['Stem', 'Carries water and food, holds up the plant'], ['Leaf', 'Makes food using sunlight'], ['Flower', 'Makes seeds and fruits'], ['Fruit', 'Protects and spreads the seeds']] },
          { h: 'Simple experiment', p: 'Place two similar potted plants, one in sunlight and one in a dark cupboard. Water both equally for one week. Write down what you see. The plant without light turns pale and weak.' },
          { note: 'Plants give us the oxygen we breathe. Planting a tree is a gift to everyone.' },
        ],
      },
      {
        lang: 'kn', title: 'ಸಸ್ಯಗಳು ಮತ್ತು ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ', subtitle: '5-8ನೇ ತರಗತಿ · ವಿಜ್ಞಾನ ಟಿಪ್ಪಣಿ',
        description: 'ಹಸಿರು ಎಲೆಗಳು ಸೂರ್ಯನ ಬೆಳಕಿನಿಂದ ಆಹಾರ ತಯಾರಿಸುವ ಬಗೆ.',
        blocks: [
          { h: 'ಸಸ್ಯಗಳು ಆಹಾರ ತಯಾರಿಸುವುದು ಹೇಗೆ?', p: 'ಹಸಿರು ಎಲೆಗಳಲ್ಲಿ ಪತ್ರಹರಿತ್ತು ಇರುತ್ತದೆ. ಸೂರ್ಯನ ಬೆಳಕು, ಮಣ್ಣಿನಿಂದ ಬರುವ ನೀರು ಮತ್ತು ಗಾಳಿಯಲ್ಲಿರುವ ಇಂಗಾಲದ ಡೈಆಕ್ಸೈಡ್ ಬಳಸಿ ಎಲೆಗಳು ಆಹಾರ ತಯಾರಿಸುತ್ತವೆ ಮತ್ತು ಆಮ್ಲಜನಕ ಬಿಡುಗಡೆ ಮಾಡುತ್ತವೆ. ಇದಕ್ಕೆ ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ ಎನ್ನುತ್ತಾರೆ.' },
          { h: 'ಸಸ್ಯದ ಭಾಗಗಳು', table: [['ಭಾಗ', 'ಕೆಲಸ'], ['ಬೇರು', 'ಸಸ್ಯವನ್ನು ಹಿಡಿದಿಡುತ್ತದೆ, ನೀರನ್ನು ಹೀರುತ್ತದೆ'], ['ಕಾಂಡ', 'ನೀರು ಮತ್ತು ಆಹಾರ ಸಾಗಿಸುತ್ತದೆ'], ['ಎಲೆ', 'ಸೂರ್ಯನ ಬೆಳಕಿನಿಂದ ಆಹಾರ ತಯಾರಿಸುತ್ತದೆ'], ['ಹೂವು', 'ಬೀಜ ಮತ್ತು ಹಣ್ಣು ನೀಡುತ್ತದೆ']] },
          { note: 'ನಾವು ಉಸಿರಾಡುವ ಆಮ್ಲಜನಕವನ್ನು ಸಸ್ಯಗಳು ನೀಡುತ್ತವೆ. ಒಂದು ಗಿಡ ನೆಡುವುದು ಎಲ್ಲರಿಗೂ ಕೊಡುಗೆ.' },
        ],
      },
    ],
  },
  {
    slug: 'simple-machines', subject: 'science', type: 'worksheet', from: 6, to: 8, author: 'Jnanaganga Team', collections: [], color: '#f59e0b',
    variants: [{
      lang: 'en', title: 'Simple Machines Worksheet', subtitle: 'Class 6-8 · Science worksheet',
      description: 'Levers, pulleys, wedges and inclined planes in everyday life, with practice questions.',
      blocks: [
        { h: 'Six simple machines', table: [['Machine', 'Everyday example'], ['Lever', 'See-saw, scissors, crowbar'], ['Pulley', 'Well pulley, flag pole'], ['Inclined plane', 'Ramp, slide'], ['Wedge', 'Knife, axe'], ['Screw', 'Bottle cap, jar lid'], ['Wheel and axle', 'Bicycle, bullock cart']] },
        { h: 'Questions', list: ['Which simple machine helps you lift water from a well?', 'Why is it easier to push a heavy box up a ramp than to lift it straight up?', 'Name two levers you use at home.', 'Draw and label a see-saw. Mark the fulcrum.'] },
        { note: 'Activity: find five simple machines on your way to school and list them.' },
      ],
    }],
  },
  // ---------------------------------------------------------------- SOCIAL SCIENCE / HISTORY
  {
    slug: 'karnataka', subject: 'social-science', type: 'pdf_book', from: 4, to: 7, author: 'Jnanaganga Team', collections: ['project-help'], color: '#16285f',
    variants: [
      {
        lang: 'en', title: 'Karnataka: Our State', subtitle: 'Class 4-7 · Social Science picture book',
        description: 'Geography, rivers, famous places and the Kannada language in one short book.',
        blocks: [
          { h: 'About Karnataka', p: 'Karnataka is a state in southern India. Its capital is Bengaluru. People here speak Kannada. The state was formed on 1 November 1956 and this day is celebrated as Kannada Rajyotsava.' },
          { h: 'Land and rivers', list: ['The Western Ghats run along the west with thick green forests.', 'The Kaveri, Krishna, Tungabhadra and Sharavathi are important rivers.', 'The Arabian Sea lies along the coast of the state.'] },
          { h: 'Places to know', table: [['Place', 'Known for'], ['Hampi', 'Ruins of the Vijayanagara empire, a World Heritage Site'], ['Mysuru', 'Palace and the famous Dasara festival'], ['Jog Falls', 'One of the highest waterfalls in India'], ['Badami', 'Rock-cut cave temples of the Chalukyas'], ['Belur and Halebidu', 'Beautiful Hoysala temples'], ['Vijayapura', 'Gol Gumbaz with its giant dome']] },
          { note: 'Project idea: draw a map of Karnataka and mark five places you would like to visit.' },
        ],
      },
      {
        lang: 'kn', title: 'ಕರ್ನಾಟಕ: ನಮ್ಮ ರಾಜ್ಯ', subtitle: '4-7ನೇ ತರಗತಿ · ಸಮಾಜ ವಿಜ್ಞಾನ ಚಿತ್ರ ಪುಸ್ತಕ',
        description: 'ಕರ್ನಾಟಕದ ನದಿಗಳು, ಪ್ರಸಿದ್ಧ ಸ್ಥಳಗಳು ಮತ್ತು ಕನ್ನಡ ನುಡಿಯ ಪರಿಚಯ.',
        blocks: [
          { h: 'ಕರ್ನಾಟಕದ ಪರಿಚಯ', p: 'ಕರ್ನಾಟಕ ದಕ್ಷಿಣ ಭಾರತದ ಒಂದು ರಾಜ್ಯ. ಇದರ ರಾಜಧಾನಿ ಬೆಂಗಳೂರು. ಇಲ್ಲಿನ ಜನರ ಮಾತೃಭಾಷೆ ಕನ್ನಡ. ಕನ್ನಡ ಮಾತನಾಡುವ ಪ್ರದೇಶಗಳು ಒಂದಾದ ದಿನ ನವೆಂಬರ್ 1 (1956). ಈ ದಿನವನ್ನು ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವ ಎಂದು ಆಚರಿಸುತ್ತೇವೆ.' },
          { h: 'ನದಿಗಳು ಮತ್ತು ಭೂಪ್ರದೇಶ', list: ['ಪಶ್ಚಿಮ ಘಟ್ಟಗಳು ಹಸಿರು ಕಾಡುಗಳಿಂದ ಕೂಡಿವೆ.', 'ಕಾವೇರಿ, ಕೃಷ್ಣಾ, ತುಂಗಭದ್ರಾ ಮತ್ತು ಶರಾವತಿ ಪ್ರಮುಖ ನದಿಗಳು.', 'ರಾಜ್ಯದ ಪಶ್ಚಿಮಕ್ಕೆ ಅರಬ್ಬೀ ಸಮುದ್ರವಿದೆ.'] },
          { h: 'ತಿಳಿಯಬೇಕಾದ ಸ್ಥಳಗಳು', table: [['ಸ್ಥಳ', 'ವಿಶೇಷ'], ['ಹಂಪಿ', 'ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯದ ಅವಶೇಷಗಳು, ವಿಶ್ವ ಪಾರಂಪರಿಕ ತಾಣ'], ['ಮೈಸೂರು', 'ಅರಮನೆ ಮತ್ತು ದಸರಾ ಹಬ್ಬ'], ['ಜೋಗ ಜಲಪಾತ', 'ಭಾರತದ ಅತಿ ಎತ್ತರದ ಜಲಪಾತಗಳಲ್ಲಿ ಒಂದು'], ['ಬಾದಾಮಿ', 'ಚಾಲುಕ್ಯರ ಗುಹಾ ದೇವಾಲಯಗಳು'], ['ಬೇಲೂರು, ಹಳೆಬೀಡು', 'ಹೊಯ್ಸಳರ ಸುಂದರ ದೇವಾಲಯಗಳು'], ['ವಿಜಯಪುರ', 'ಗೋಲ್ ಗುಮ್ಮಟ']] },
          { note: 'ಯೋಜನೆ: ಕರ್ನಾಟಕದ ನಕ್ಷೆ ಬರೆದು ನೀವು ನೋಡಲು ಬಯಸುವ ಐದು ಸ್ಥಳಗಳನ್ನು ಗುರುತಿಸಿ.' },
        ],
      },
    ],
  },
  {
    slug: 'dynasties', subject: 'history-culture', type: 'pdf_notes', from: 7, to: 10, author: 'Jnanaganga Team', collections: ['exam-awareness', 'project-help'], color: '#b45309',
    variants: [
      {
        lang: 'en', title: 'Great Dynasties of Karnataka', subtitle: 'Class 7-10 · History notes',
        description: 'A quick timeline of the Kadambas, Chalukyas, Rashtrakutas, Hoysalas, Vijayanagara and Wodeyars.',
        blocks: [
          { h: 'Timeline at a glance', table: [['Dynasty', 'Capital', 'Remembered for'], ['Kadambas', 'Banavasi', 'First Kannada-speaking royal dynasty'], ['Chalukyas of Badami', 'Badami', 'Rock-cut temples; King Pulakeshi II'], ['Rashtrakutas', 'Manyakheta', 'Kavirajamarga, an early Kannada literary work'], ['Hoysalas', 'Belur, Halebidu', 'Intricately carved stone temples'], ['Vijayanagara', 'Hampi', 'A great empire founded in 1336; King Krishnadevaraya'], ['Wodeyars', 'Mysuru', 'Rulers of Mysore for centuries; patrons of art and Dasara']] },
          { h: 'Why it matters', p: 'These kingdoms gave us temples, poetry, music and the Kannada language we speak today. Visiting their monuments is a way to meet history.' },
          { note: 'Project idea: make a timeline poster and add a picture of one monument from each dynasty.' },
        ],
      },
      {
        lang: 'kn', title: 'ಕರ್ನಾಟಕದ ಮಹಾನ್ ರಾಜವಂಶಗಳು', subtitle: '7-10ನೇ ತರಗತಿ · ಇತಿಹಾಸ ಟಿಪ್ಪಣಿ',
        description: 'ಕದಂಬ, ಚಾಲುಕ್ಯ, ರಾಷ್ಟ್ರಕೂಟ, ಹೊಯ್ಸಳ, ವಿಜಯನಗರ ಮತ್ತು ಒಡೆಯರ ಸಂಕ್ಷಿಪ್ತ ಪರಿಚಯ.',
        blocks: [
          { h: 'ಒಂದು ನೋಟ', table: [['ರಾಜವಂಶ', 'ರಾಜಧಾನಿ', 'ವಿಶೇಷ'], ['ಕದಂಬರು', 'ಬನವಾಸಿ', 'ಕನ್ನಡದ ಮೊದಲ ರಾಜವಂಶ'], ['ಬಾದಾಮಿ ಚಾಲುಕ್ಯರು', 'ಬಾದಾಮಿ', 'ಗುಹಾ ದೇವಾಲಯಗಳು, ಎರಡನೇ ಪುಲಕೇಶಿ'], ['ರಾಷ್ಟ್ರಕೂಟರು', 'ಮಾನ್ಯಖೇಟ', 'ಕವಿರಾಜಮಾರ್ಗ ಕೃತಿ'], ['ಹೊಯ್ಸಳರು', 'ಬೇಲೂರು, ಹಳೆಬೀಡು', 'ಕಲ್ಲಿನ ಸುಂದರ ಕೆತ್ತನೆಗಳು'], ['ವಿಜಯನಗರ', 'ಹಂಪಿ', '1336ರಲ್ಲಿ ಸ್ಥಾಪನೆ; ಶ್ರೀಕೃಷ್ಣದೇವರಾಯ'], ['ಒಡೆಯರು', 'ಮೈಸೂರು', 'ಕಲೆಯ ಪೋಷಕರು, ದಸರಾ ಹಬ್ಬ']] },
          { p: 'ಈ ರಾಜ್ಯಗಳು ನಮಗೆ ದೇವಾಲಯ, ಕಾವ್ಯ, ಸಂಗೀತ ಮತ್ತು ಕನ್ನಡ ಭಾಷೆಯನ್ನು ನೀಡಿವೆ.' },
        ],
      },
    ],
  },
  {
    slug: 'festivals', subject: 'history-culture', type: 'pdf_book', from: 3, to: 8, author: 'Jnanaganga Team', collections: ['festivals'], color: '#ec4899',
    variants: [
      {
        lang: 'en', title: 'Festivals of Karnataka', subtitle: 'Class 3-8 · Culture picture book',
        description: 'Ugadi, Sankranti, Dasara, Deepavali and Kannada Rajyotsava explained simply.',
        blocks: [
          { h: 'Colourful days of the year', table: [['Festival', 'When', 'What we do'], ['Ugadi', 'March or April', 'Kannada new year. We eat bevu-bella, a mix of neem and jaggery, to accept both sweet and bitter days.'], ['Makara Sankranti', 'January', 'Harvest festival. People share ellu-bella (sesame and jaggery).'], ['Mysuru Dasara', 'September or October', 'Ten days of music, dance and the grand procession called Jamboo Savari.'], ['Deepavali', 'October or November', 'Festival of lights with lamps and sweets.'], ['Kannada Rajyotsava', '1 November', 'We celebrate the state and the Kannada language.']] },
          { note: 'Talk to your grandparents and write down one festival story that is not in this book.' },
        ],
      },
      {
        lang: 'kn', title: 'ಕರ್ನಾಟಕದ ಹಬ್ಬಗಳು', subtitle: '3-8ನೇ ತರಗತಿ · ಸಂಸ್ಕೃತಿ ಚಿತ್ರ ಪುಸ್ತಕ',
        description: 'ಯುಗಾದಿ, ಸಂಕ್ರಾಂತಿ, ದಸರಾ, ದೀಪಾವಳಿ ಮತ್ತು ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವದ ಸರಳ ಪರಿಚಯ.',
        blocks: [
          { h: 'ವರ್ಷದ ಬಣ್ಣದ ದಿನಗಳು', table: [['ಹಬ್ಬ', 'ಯಾವಾಗ', 'ವಿಶೇಷ'], ['ಯುಗಾದಿ', 'ಮಾರ್ಚ್ ಅಥವಾ ಏಪ್ರಿಲ್', 'ಕನ್ನಡ ಹೊಸ ವರ್ಷ. ಬೇವು-ಬೆಲ್ಲ ತಿಂದು ಸುಖ ದುಃಖ ಎರಡನ್ನೂ ಸ್ವೀಕರಿಸುತ್ತೇವೆ.'], ['ಮಕರ ಸಂಕ್ರಾಂತಿ', 'ಜನವರಿ', 'ಸುಗ್ಗಿ ಹಬ್ಬ. ಎಳ್ಳು-ಬೆಲ್ಲ ಹಂಚುತ್ತೇವೆ.'], ['ಮೈಸೂರು ದಸರಾ', 'ಸೆಪ್ಟೆಂಬರ್ ಅಥವಾ ಅಕ್ಟೋಬರ್', 'ಹತ್ತು ದಿನಗಳ ಸಂಭ್ರಮ, ಜಂಬೂ ಸವಾರಿ.'], ['ದೀಪಾವಳಿ', 'ಅಕ್ಟೋಬರ್ ಅಥವಾ ನವೆಂಬರ್', 'ದೀಪಗಳ ಹಬ್ಬ.'], ['ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವ', 'ನವೆಂಬರ್ 1', 'ಕನ್ನಡ ನಾಡು ಮತ್ತು ನುಡಿಯ ಹಬ್ಬ.']] },
        ],
      },
    ],
  },
  // ---------------------------------------------------------------- LANGUAGES
  {
    slug: 'varnamale', subject: 'kannada', type: 'pdf_book', from: 1, to: 3, author: 'Jnanaganga Team', collections: ['illustrated'], color: '#ef4444',
    variants: [{
      lang: 'kn', title: 'ಕನ್ನಡ ವರ್ಣಮಾಲೆ', subtitle: '1-3ನೇ ತರಗತಿ · ಅಕ್ಷರ ಕಲಿಕೆ',
      description: 'ಸ್ವರ ಮತ್ತು ವ್ಯಂಜನಗಳನ್ನು ಉದಾಹರಣೆ ಪದಗಳೊಂದಿಗೆ ಕಲಿಯಿರಿ.',
      blocks: [
        { h: 'ಸ್ವರಗಳು', p: 'ಅ ಆ ಇ ಈ ಉ ಊ ಋ ಎ ಏ ಐ ಒ ಓ ಔ' },
        { p: 'ಯೋಗವಾಹಗಳು: ಅಂ ಅಃ' },
        { h: 'ವ್ಯಂಜನಗಳು', table: [['ವರ್ಗ', 'ಅಕ್ಷರಗಳು'], ['ಕ ವರ್ಗ', 'ಕ ಖ ಗ ಘ ಙ'], ['ಚ ವರ್ಗ', 'ಚ ಛ ಜ ಝ ಞ'], ['ಟ ವರ್ಗ', 'ಟ ಠ ಡ ಢ ಣ'], ['ತ ವರ್ಗ', 'ತ ಥ ದ ಧ ನ'], ['ಪ ವರ್ಗ', 'ಪ ಫ ಬ ಭ ಮ'], ['ಅವರ್ಗೀಯ', 'ಯ ರ ಲ ವ ಶ ಷ ಸ ಹ ಳ']] },
        { h: 'ಪದಗಳನ್ನು ಓದಿ', table: [['ಅಕ್ಷರ', 'ಪದ'], ['ಅ', 'ಅಮ್ಮ'], ['ಆ', 'ಆನೆ'], ['ಇ', 'ಇಲಿ'], ['ಉ', 'ಉಂಗುರ'], ['ಎ', 'ಎಲೆ'], ['ಒ', 'ಒಂಟೆ'], ['ಕ', 'ಕಮಲ'], ['ಮ', 'ಮರ']] },
        { note: 'ಪ್ರತಿದಿನ ಒಂದು ಅಕ್ಷರವನ್ನು ಐದು ಬಾರಿ ಬರೆದು ಓದಿ.' },
      ],
    }],
  },
  {
    slug: 'grammar', subject: 'english', type: 'pdf_notes', from: 4, to: 7, author: 'Jnanaganga Team', collections: [], color: '#0ea5e9',
    variants: [{
      lang: 'en', title: 'English Grammar Basics', subtitle: 'Class 4-7 · English notes',
      description: 'Nouns, pronouns, verbs, adjectives and adverbs with simple examples.',
      blocks: [
        { h: 'Parts of speech', table: [['Part', 'What it does', 'Example'], ['Noun', 'Names a person, place, animal or thing', 'Meena, Mysuru, elephant, book'], ['Pronoun', 'Takes the place of a noun', 'she, they, it'], ['Verb', 'Shows an action or state', 'run, read, is'], ['Adjective', 'Describes a noun', 'tall boy, red flower'], ['Adverb', 'Tells how, when or where', 'quickly, today, here']] },
        { h: 'Try it', list: ['The small bird sings sweetly. (Find the adjective and the adverb.)', 'Write three sentences about your school using one adjective in each.', 'Change the nouns to pronouns: Ravi gave the book to Meena.'] },
        { note: 'Read one short story every day. Reading is the best way to learn English.' },
      ],
    }],
  },
  // ---------------------------------------------------------------- EVS / GK / CS / ART
  {
    slug: 'save-water', subject: 'environmental-studies', type: 'pdf_book', from: 1, to: 5, author: 'Jnanaganga Team', collections: ['environment', 'illustrated'], color: '#0ea5e9',
    variants: [
      {
        lang: 'en', title: 'Save Water, Save Life', subtitle: 'Class 1-5 · Environmental studies',
        description: 'Easy ways children can save water at home and at school.',
        blocks: [
          { h: 'Why water matters', p: 'We drink water, cook with it, wash with it, and plants and animals need it too. But clean water is limited, so we must not waste it.' },
          { h: 'What can I do?', list: ['Close the tap while brushing your teeth.', 'Do not leave the tap running when washing hands. Use only as much as needed.', 'Tell an elder if you see a leaking tap.', 'Use a bucket and mug for bathing instead of a shower.', 'Water plants with leftover drinking water from your bottle.'] },
          { note: 'A tap that drips one drop every second wastes thousands of litres in a year. Small drops make a big difference!' },
        ],
      },
      {
        lang: 'kn', title: 'ನೀರು ಉಳಿಸಿ, ಜೀವ ಉಳಿಸಿ', subtitle: '1-5ನೇ ತರಗತಿ · ಪರಿಸರ ಅಧ್ಯಯನ',
        description: 'ಮನೆ ಮತ್ತು ಶಾಲೆಯಲ್ಲಿ ನೀರು ಉಳಿಸುವ ಸುಲಭ ದಾರಿಗಳು.',
        blocks: [
          { h: 'ನೀರು ಏಕೆ ಮುಖ್ಯ?', p: 'ನಾವು ನೀರು ಕುಡಿಯುತ್ತೇವೆ, ಅಡುಗೆ ಮಾಡುತ್ತೇವೆ, ಸ್ನಾನ ಮಾಡುತ್ತೇವೆ. ಗಿಡ ಮತ್ತು ಪ್ರಾಣಿಗಳಿಗೂ ನೀರು ಬೇಕು. ಶುದ್ಧ ನೀರು ಸೀಮಿತವಾಗಿದೆ, ಆದ್ದರಿಂದ ಅದನ್ನು ವ್ಯರ್ಥ ಮಾಡಬಾರದು.' },
          { h: 'ನಾನು ಏನು ಮಾಡಬಹುದು?', list: ['ಹಲ್ಲು ಉಜ್ಜುವಾಗ ನಲ್ಲಿ ಮುಚ್ಚಿ.', 'ಕೈ ತೊಳೆಯುವಾಗ ಬೇಕಾದಷ್ಟೇ ನೀರು ಬಳಸಿ.', 'ನಲ್ಲಿ ಸೋರುತ್ತಿದ್ದರೆ ದೊಡ್ಡವರಿಗೆ ತಿಳಿಸಿ.', 'ಸ್ನಾನಕ್ಕೆ ಬಕೆಟ್ ಮತ್ತು ಚೊಂಬು ಬಳಸಿ.', 'ಬಾಟಲಿಯಲ್ಲಿ ಉಳಿದ ನೀರನ್ನು ಗಿಡಗಳಿಗೆ ಹಾಕಿ.'] },
          { note: 'ಒಂದು ಹನಿ ನೀರು ಸೋರಿದರೂ ವರ್ಷದಲ್ಲಿ ಸಾವಿರಾರು ಲೀಟರ್ ವ್ಯರ್ಥವಾಗುತ್ತದೆ.' },
        ],
      },
    ],
  },
  {
    slug: 'india-facts', subject: 'general-knowledge', type: 'pdf_notes', from: 5, to: 10, author: 'Jnanaganga Team', collections: ['exam-awareness'], color: '#f59e0b',
    variants: [
      {
        lang: 'en', title: 'India: Quick Facts', subtitle: 'Class 5-10 · General knowledge',
        description: 'National symbols, important dates and facts about India in one page.',
        blocks: [
          { h: 'National symbols', table: [['Symbol', 'India'], ['National animal', 'Tiger'], ['National bird', 'Peacock'], ['National flower', 'Lotus'], ['National fruit', 'Mango'], ['National tree', 'Banyan'], ['National anthem', 'Jana Gana Mana'], ['National song', 'Vande Mataram']] },
          { h: 'Important dates', table: [['Date', 'Day'], ['15 August', 'Independence Day (1947)'], ['26 January', 'Republic Day (1950)'], ['2 October', 'Gandhi Jayanti'], ['14 November', 'Children\'s Day']] },
          { h: 'Did you know?', list: ['India has 28 states and 8 union territories.', 'The Ganga is the longest river that flows in India.', 'Kangchenjunga is the highest mountain peak in India.', 'The capital of India is New Delhi.'] },
        ],
      },
      {
        lang: 'kn', title: 'ಭಾರತ: ಸಂಕ್ಷಿಪ್ತ ಮಾಹಿತಿ', subtitle: '5-10ನೇ ತರಗತಿ · ಸಾಮಾನ್ಯ ಜ್ಞಾನ',
        description: 'ರಾಷ್ಟ್ರೀಯ ಚಿಹ್ನೆಗಳು, ಮುಖ್ಯ ದಿನಗಳು ಮತ್ತು ಭಾರತದ ಬಗ್ಗೆ ಸರಳ ಮಾಹಿತಿ.',
        blocks: [
          { h: 'ರಾಷ್ಟ್ರೀಯ ಚಿಹ್ನೆಗಳು', table: [['ಚಿಹ್ನೆ', 'ಭಾರತ'], ['ರಾಷ್ಟ್ರೀಯ ಪ್ರಾಣಿ', 'ಹುಲಿ'], ['ರಾಷ್ಟ್ರೀಯ ಪಕ್ಷಿ', 'ನವಿಲು'], ['ರಾಷ್ಟ್ರೀಯ ಹೂವು', 'ಕಮಲ'], ['ರಾಷ್ಟ್ರೀಯ ಹಣ್ಣು', 'ಮಾವು'], ['ರಾಷ್ಟ್ರೀಯ ವೃಕ್ಷ', 'ಆಲದ ಮರ']] },
          { h: 'ಮುಖ್ಯ ದಿನಗಳು', table: [['ದಿನಾಂಕ', 'ದಿನ'], ['ಆಗಸ್ಟ್ 15', 'ಸ್ವಾತಂತ್ರ್ಯ ದಿನ (1947)'], ['ಜನವರಿ 26', 'ಗಣರಾಜ್ಯ ದಿನ (1950)'], ['ಅಕ್ಟೋಬರ್ 2', 'ಗಾಂಧಿ ಜಯಂತಿ'], ['ನವೆಂಬರ್ 14', 'ಮಕ್ಕಳ ದಿನ']] },
          { list: ['ಭಾರತದಲ್ಲಿ 28 ರಾಜ್ಯಗಳು ಮತ್ತು 8 ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶಗಳಿವೆ.', 'ಭಾರತದ ರಾಜಧಾನಿ ನವದೆಹಲಿ.'] },
        ],
      },
    ],
  },
  {
    slug: 'computer-basics', subject: 'computer-science', type: 'pdf_notes', from: 5, to: 8, author: 'Jnanaganga Team', collections: [], color: '#6366f1',
    variants: [
      {
        lang: 'en', title: 'Computer Basics', subtitle: 'Class 5-8 · Computer science notes',
        description: 'Hardware, software, input and output devices explained with everyday examples.',
        blocks: [
          { h: 'Hardware and software', p: 'Hardware is every part of a computer that you can touch, like the keyboard and monitor. Software is the set of instructions that tells the hardware what to do, like a game or a drawing program.' },
          { h: 'Devices', table: [['Kind', 'Job', 'Examples'], ['Input', 'Sends information in', 'Keyboard, mouse, microphone'], ['Output', 'Shows results', 'Monitor, printer, speaker'], ['Storage', 'Keeps files safe', 'Hard disk, pen drive'], ['Processor (CPU)', 'The brain that does the work', 'Inside the computer']] },
          { h: 'Stay safe online', list: ['Never share your password, not even with friends.', 'Do not talk to strangers online.', 'Tell a teacher or parent if something online makes you uncomfortable.'] },
        ],
      },
      {
        lang: 'kn', title: 'ಕಂಪ್ಯೂಟರ್ ಪರಿಚಯ', subtitle: '5-8ನೇ ತರಗತಿ · ಕಂಪ್ಯೂಟರ್ ವಿಜ್ಞಾನ',
        description: 'ಹಾರ್ಡ್ವೇರ್, ಸಾಫ್ಟ್ವೇರ್, ಇನ್ಪುಟ್ ಮತ್ತು ಔಟ್ಪುಟ್ ಸಾಧನಗಳ ಸರಳ ಪರಿಚಯ.',
        blocks: [
          { h: 'ಹಾರ್ಡ್ವೇರ್ ಮತ್ತು ಸಾಫ್ಟ್ವೇರ್', p: 'ಕಂಪ್ಯೂಟರ್ನ ಮುಟ್ಟಬಹುದಾದ ಭಾಗಗಳು ಹಾರ್ಡ್ವೇರ್. ಕೀಬೋರ್ಡ್, ಮಾನಿಟರ್ ಇವುಗಳಿಗೆ ಉದಾಹರಣೆ. ಹಾರ್ಡ್ವೇರ್ಗೆ ಏನು ಮಾಡಬೇಕೆಂದು ಹೇಳುವ ಆದೇಶಗಳ ಸಮೂಹವೇ ಸಾಫ್ಟ್ವೇರ್.' },
          { h: 'ಸಾಧನಗಳು', table: [['ಬಗೆ', 'ಕೆಲಸ', 'ಉದಾಹರಣೆ'], ['ಇನ್ಪುಟ್', 'ಮಾಹಿತಿ ಒಳಗೆ ಕಳುಹಿಸುತ್ತದೆ', 'ಕೀಬೋರ್ಡ್, ಮೌಸ್'], ['ಔಟ್ಪುಟ್', 'ಫಲಿತಾಂಶ ತೋರಿಸುತ್ತದೆ', 'ಮಾನಿಟರ್, ಪ್ರಿಂಟರ್']] },
          { note: 'ನಿಮ್ಮ ಪಾಸ್ವರ್ಡ್ ಅನ್ನು ಯಾರಿಗೂ ಹೇಳಬೇಡಿ.' },
        ],
      },
    ],
  },
  {
    slug: 'rangoli', subject: 'art-creativity', type: 'presentation', from: 3, to: 8, author: 'Jnanaganga Team', collections: ['festivals', 'illustrated'], color: '#ec4899', landscape: true,
    variants: [
      {
        lang: 'en', title: 'Draw Along: Rangoli Patterns', subtitle: 'Class 3-8 · Art slides',
        description: 'Step-by-step rangoli ideas using dots, lines and petals that you can draw on paper.',
        blocks: [
          { h: 'Step 1: Make a dot grid', p: 'Draw a square of 5 x 5 dots with equal gaps. Dots are the guide for your design.' },
          { h: 'Step 2: Join the dots', p: 'Join dots with curved lines to make petals. Try joining every second dot to make a star.' },
          { h: 'Step 3: Add colour', p: 'Use two or three bright colours only. Colour the petals in turn so the pattern repeats.' },
          { note: 'Share a photo of your drawing in the Knowledge Corner for your teacher to approve.' },
        ],
      },
      {
        lang: 'kn', title: 'ರಂಗೋಲಿ ಬಿಡಿಸೋಣ', subtitle: '3-8ನೇ ತರಗತಿ · ಕಲಾ ಸ್ಲೈಡ್ಗಳು',
        description: 'ಚುಕ್ಕೆ ಮತ್ತು ರೇಖೆಗಳಿಂದ ರಂಗೋಲಿ ಬಿಡಿಸುವ ಹಂತ ಹಂತದ ಸಲಹೆಗಳು.',
        blocks: [
          { h: 'ಹಂತ 1: ಚುಕ್ಕೆಗಳನ್ನು ಇಡಿ', p: 'ಸಮ ಅಂತರದಲ್ಲಿ 5 x 5 ಚುಕ್ಕೆಗಳನ್ನು ಇಡಿ. ಚುಕ್ಕೆಗಳೇ ನಿಮ್ಮ ಚಿತ್ರಕ್ಕೆ ಮಾರ್ಗದರ್ಶಿ.' },
          { h: 'ಹಂತ 2: ಚುಕ್ಕೆಗಳನ್ನು ಜೋಡಿಸಿ', p: 'ಬಾಗಿದ ರೇಖೆಗಳಿಂದ ಚುಕ್ಕೆಗಳನ್ನು ಜೋಡಿಸಿ ದಳಗಳನ್ನು ಮಾಡಿ.' },
          { h: 'ಹಂತ 3: ಬಣ್ಣ ಹಚ್ಚಿ', p: 'ಎರಡು ಅಥವಾ ಮೂರು ಬಣ್ಣಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿ. ಒಂದರ ನಂತರ ಒಂದರಂತೆ ದಳಗಳಿಗೆ ಬಣ್ಣ ಹಚ್ಚಿ.' },
        ],
      },
    ],
  },
  {
    slug: 'study-skills', subject: 'general-knowledge', type: 'pdf_notes', from: 8, to: 10, author: 'Jnanaganga Team', collections: ['exam-awareness'], color: '#2f9e5b',
    variants: [
      {
        lang: 'en', title: 'Study Skills and Exam Awareness', subtitle: 'Class 8-10 · Guidance notes',
        description: 'How to plan your study time, revise well and know the opportunities after Class 10.',
        blocks: [
          { h: 'Plan your study', list: ['Make a weekly timetable and give more time to your difficult subjects.', 'Study in short sessions of 30 to 40 minutes with a 5 minute break.', 'After reading, close the book and try to write what you remember. This is called active recall.', 'Sleep 8 hours. A rested mind remembers more.'] },
          { h: 'Before exams', list: ['Solve previous year question papers.', 'Revise formulas and key words on a single sheet.', 'Keep your pen, pencil and hall ticket ready the night before.'] },
          { h: 'Opportunities to know about', list: ['SSLC (Class 10) is a board examination in Karnataka.', 'After Class 10 you can choose PUC, a Diploma or ITI courses.', 'Scholarship exams such as NMMS are held for Class 8 students.', 'Jawahar Navodaya Vidyalaya entrance is for entry into Class 6.'] },
          { note: 'Always check the official notification for dates and eligibility. Ask your teacher for guidance.' },
        ],
      },
      {
        lang: 'kn', title: 'ಅಧ್ಯಯನ ಕೌಶಲ ಮತ್ತು ಪರೀಕ್ಷಾ ಮಾಹಿತಿ', subtitle: '8-10ನೇ ತರಗತಿ · ಮಾರ್ಗದರ್ಶನ ಟಿಪ್ಪಣಿ',
        description: 'ಓದುವ ಸಮಯವನ್ನು ಯೋಜಿಸುವುದು, ಪುನರಾವರ್ತನೆ ಮತ್ತು 10ನೇ ತರಗತಿಯ ನಂತರದ ಅವಕಾಶಗಳು.',
        blocks: [
          { h: 'ಓದುವ ಯೋಜನೆ', list: ['ವಾರದ ಸಮಯ ಪಟ್ಟಿ ಮಾಡಿ, ಕಷ್ಟದ ವಿಷಯಗಳಿಗೆ ಹೆಚ್ಚು ಸಮಯ ಕೊಡಿ.', '30 ರಿಂದ 40 ನಿಮಿಷ ಓದಿ, 5 ನಿಮಿಷ ವಿರಾಮ ತೆಗೆದುಕೊಳ್ಳಿ.', 'ಓದಿದ ನಂತರ ಪುಸ್ತಕ ಮುಚ್ಚಿ, ನೆನಪಿರುವುದನ್ನು ಬರೆಯಿರಿ.', 'ದಿನಕ್ಕೆ 8 ಗಂಟೆ ನಿದ್ರೆ ಮಾಡಿ.'] },
          { h: 'ತಿಳಿದಿರಬೇಕಾದ ಅವಕಾಶಗಳು', list: ['10ನೇ ತರಗತಿಯಲ್ಲಿ ಎಸ್ಎಸ್ಎಲ್ಸಿ ಮಂಡಳಿ ಪರೀಕ್ಷೆ ಇರುತ್ತದೆ.', 'ನಂತರ ಪಿಯುಸಿ, ಡಿಪ್ಲೊಮಾ ಅಥವಾ ಐಟಿಐ ಆಯ್ಕೆ ಮಾಡಬಹುದು.', '8ನೇ ತರಗತಿಯ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಎನ್ಎಂಎಂಎಸ್ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪರೀಕ್ಷೆ ಇರುತ್ತದೆ.'] },
          { note: 'ದಿನಾಂಕ ಮತ್ತು ಅರ್ಹತೆಯನ್ನು ಅಧಿಕೃತ ಪ್ರಕಟಣೆಯಲ್ಲಿ ಪರೀಕ್ಷಿಸಿ. ಶಿಕ್ಷಕರ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ.' },
        ],
      },
    ],
  },
];
