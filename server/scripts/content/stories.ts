export interface StoryVariant { lang: 'kn' | 'en'; title: string; description: string; body: string }
export interface StoryDef {
  slug: string; subject: string; from: number; to: number; author: string; collections: string[]; variants: StoryVariant[];
}

export const stories: StoryDef[] = [
  {
    slug: 'thirsty-crow', subject: 'stories-literature', from: 1, to: 4, author: 'Retold from Aesop (public domain)', collections: ['moral-stories', 'illustrated'],
    variants: [
      {
        lang: 'en', title: 'The Thirsty Crow', description: 'A clever crow finds a way to drink water from a tall pot.',
        body: `On a hot summer day, a crow flew high in the sky. He was very thirsty, but there was no water anywhere. The rivers were dry and the ponds were empty.

After a long search, the crow saw a clay pot under a tree. He flew down and peeped inside. There was a little water at the bottom. He tried to reach it with his beak, but the pot was too tall. His beak could not touch the water.

The crow felt sad. He tried to push the pot, but it was too heavy. He sat down and thought, "There must be a way."

Then he saw small pebbles lying on the ground. A bright idea came to him! He picked up one pebble and dropped it into the pot. Then another, and another.

Slowly, the water rose higher and higher. At last the water came up to the top. The crow drank happily and flew away.

Moral: Where there is a will, there is a way. Patience and clever thinking can solve big problems.`,
      },
      {
        lang: 'kn', title: 'ಬಾಯಾರಿದ ಕಾಗೆ', description: 'ಬುದ್ಧಿವಂತ ಕಾಗೆ ಎತ್ತರದ ಮಡಕೆಯಿಂದ ನೀರು ಕುಡಿದ ಕಥೆ.',
        body: `ಒಂದು ಬೇಸಿಗೆಯ ದಿನ. ಒಂದು ಕಾಗೆ ಆಕಾಶದಲ್ಲಿ ಹಾರುತ್ತಿತ್ತು. ಅದಕ್ಕೆ ತುಂಬಾ ಬಾಯಾರಿಕೆಯಾಗಿತ್ತು. ಆದರೆ ಎಲ್ಲಿಯೂ ನೀರು ಇರಲಿಲ್ಲ. ನದಿಗಳು ಬತ್ತಿದ್ದವು, ಕೆರೆಗಳು ಖಾಲಿಯಾಗಿದ್ದವು.

ತುಂಬಾ ಹುಡುಕಿದ ಮೇಲೆ ಕಾಗೆಗೆ ಒಂದು ಮರದ ಕೆಳಗೆ ಮಣ್ಣಿನ ಮಡಕೆ ಕಂಡಿತು. ಅದು ಕೆಳಗೆ ಇಳಿದು ಮಡಕೆಯೊಳಗೆ ಇಣುಕಿತು. ಕೆಳಭಾಗದಲ್ಲಿ ಸ್ವಲ್ಪ ನೀರಿತ್ತು. ಕೊಕ್ಕಿನಿಂದ ನೀರು ಮುಟ್ಟಲು ಪ್ರಯತ್ನಿಸಿತು. ಆದರೆ ಮಡಕೆ ಎತ್ತರವಾಗಿತ್ತು. ಕೊಕ್ಕು ನೀರಿಗೆ ಎಟುಕಲಿಲ್ಲ.

ಕಾಗೆಗೆ ದುಃಖವಾಯಿತು. ಮಡಕೆಯನ್ನು ಬೀಳಿಸಲು ನೋಡಿತು, ಆದರೆ ಅದು ಭಾರವಾಗಿತ್ತು. ಕಾಗೆ ಕುಳಿತು ಯೋಚಿಸಿತು, "ಏನಾದರೂ ದಾರಿ ಇರಲೇಬೇಕು."

ಆಗ ಅದಕ್ಕೆ ನೆಲದ ಮೇಲೆ ಸಣ್ಣ ಸಣ್ಣ ಕಲ್ಲುಗಳು ಕಂಡವು. ಒಂದು ಒಳ್ಳೆಯ ಉಪಾಯ ಹೊಳೆಯಿತು! ಒಂದು ಕಲ್ಲನ್ನು ಎತ್ತಿ ಮಡಕೆಯೊಳಗೆ ಹಾಕಿತು. ಮತ್ತೊಂದು, ಮತ್ತೊಂದು.

ನಿಧಾನವಾಗಿ ನೀರು ಮೇಲೆ ಮೇಲೆ ಬಂತು. ಕೊನೆಗೆ ನೀರು ಮಡಕೆಯ ಬಾಯಿಯವರೆಗೆ ಬಂತು. ಕಾಗೆ ಸಂತೋಷದಿಂದ ನೀರು ಕುಡಿದು ಹಾರಿಹೋಯಿತು.

ನೀತಿ: ಪ್ರಯತ್ನ ಮತ್ತು ಬುದ್ಧಿ ಇದ್ದರೆ ಎಂತಹ ಕಷ್ಟವನ್ನೂ ಗೆಲ್ಲಬಹುದು.`,
      },
    ],
  },
  {
    slug: 'unity', subject: 'stories-literature', from: 2, to: 6, author: 'Folk tale retold', collections: ['moral-stories', 'folk-tales'],
    variants: [
      {
        lang: 'kn', title: 'ಒಗ್ಗಟ್ಟಿನಲ್ಲಿ ಬಲವಿದೆ', description: 'ನಾಲ್ಕು ಎತ್ತುಗಳು ಮತ್ತು ಸಿಂಹದ ಜನಪದ ಕಥೆ.',
        body: `ಒಂದು ಕಾಡಿನ ಹತ್ತಿರ ಹುಲ್ಲುಗಾವಲಿತ್ತು. ಅಲ್ಲಿ ನಾಲ್ಕು ಎತ್ತುಗಳು ಒಳ್ಳೆಯ ಗೆಳೆಯರಾಗಿ ಒಟ್ಟಿಗೆ ಮೇಯುತ್ತಿದ್ದವು. ಅವು ಎಲ್ಲಿಗೆ ಹೋದರೂ ಒಟ್ಟಿಗೇ ಹೋಗುತ್ತಿದ್ದವು.

ಒಂದು ಹಸಿದ ಸಿಂಹ ಆ ಎತ್ತುಗಳನ್ನು ನೋಡಿತು. ಅದಕ್ಕೆ ಬಾಯಲ್ಲಿ ನೀರೂರಿತು. ಆದರೆ ನಾಲ್ಕೂ ಎತ್ತುಗಳು ಒಟ್ಟಿಗೆ ಇದ್ದಾಗ ಹತ್ತಿರ ಹೋಗಲು ಅದಕ್ಕೆ ಧೈರ್ಯ ಬರಲಿಲ್ಲ. ಎತ್ತುಗಳ ಕೊಂಬುಗಳು ಹರಿತವಾಗಿದ್ದವು.

ಸಿಂಹ ಒಂದು ಉಪಾಯ ಮಾಡಿತು. ಅದು ಒಂದೊಂದು ಎತ್ತಿನ ಬಳಿ ಹೋಗಿ ಬೇರೆ ಬೇರೆ ಚಾಡಿ ಹೇಳಿತು. ಕ್ರಮೇಣ ಎತ್ತುಗಳ ನಡುವೆ ಜಗಳ ಶುರುವಾಯಿತು. ಅವು ಬೇರೆ ಬೇರೆಯಾಗಿ ಮೇಯತೊಡಗಿದವು.

ಈಗ ಸಿಂಹಕ್ಕೆ ಸುಲಭವಾಯಿತು. ಅದು ಒಂದೊಂದೇ ಎತ್ತನ್ನು ಹಿಡಿಯಿತು. ಕೊನೆಯ ಎತ್ತು ಪಶ್ಚಾತ್ತಾಪ ಪಟ್ಟಿತು, "ನಾವು ಒಟ್ಟಿಗೆ ಇದ್ದಿದ್ದರೆ ಹೀಗೆ ಆಗುತ್ತಿರಲಿಲ್ಲ."

ನೀತಿ: ಒಗ್ಗಟ್ಟಿನಲ್ಲಿ ಬಲವಿದೆ. ಗೆಳೆಯರ ಜೊತೆ ಜಗಳ ಮಾಡಬೇಡಿ.`,
      },
      {
        lang: 'en', title: 'Strength in Unity', description: 'A folk tale of four oxen and a hungry lion.',
        body: `Near a forest there was a green meadow. Four oxen lived there as good friends. They ate together, rested together and went everywhere together.

A hungry lion saw the oxen and wanted to catch them. But when all four stood together, the lion did not dare to go near. Their horns were sharp and strong.

The lion made a plan. He went to each ox separately and said unkind things about the others. Slowly, the oxen began to quarrel. They stopped being friends and started to graze far apart.

Now it was easy for the lion. He caught the oxen one by one. The last ox cried, "If only we had stayed together, this would never have happened."

Moral: There is strength in unity. Do not let anyone break your friendships.`,
      },
    ],
  },
  {
    slug: 'tenali-answer', subject: 'stories-literature', from: 4, to: 8, author: 'Folk tale retold', collections: ['folk-tales', 'moral-stories'],
    variants: [
      {
        lang: 'en', title: 'Tenali Rama and the Greatest Treasure', description: 'A court tale about what is truly valuable.',
        body: `Long ago, King Krishnadevaraya ruled the great Vijayanagara empire. In his court lived a clever poet named Tenali Rama, who was known for his quick wit.

One day the king asked his courtiers, "What is the most valuable treasure in the world?"

One minister said, "Gold, Your Majesty." Another said, "Diamonds and pearls." A third said, "Power and a big army."

The king turned to Tenali Rama. "And what do you say?"

Rama bowed and said, "Maharaja, gold can be stolen, diamonds can be lost, and an army can be defeated. But what you learn stays with you always. Knowledge is the greatest treasure. No one can take it away."

The king smiled and agreed. He was so pleased that he ordered a new library to be built in the capital, so that every child could read and learn.

Moral: Knowledge is a treasure that grows when you share it.`,
      },
      {
        lang: 'kn', title: 'ತೆನಾಲಿ ರಾಮ ಮತ್ತು ಶ್ರೇಷ್ಠ ನಿಧಿ', description: 'ನಿಜವಾದ ಸಂಪತ್ತು ಯಾವುದು ಎಂಬ ದರ್ಬಾರಿನ ಕಥೆ.',
        body: `ಬಹಳ ಹಿಂದೆ ಶ್ರೀಕೃಷ್ಣದೇವರಾಯ ವಿಜಯನಗರದ ಮಹಾ ಸಾಮ್ರಾಜ್ಯವನ್ನು ಆಳುತ್ತಿದ್ದ. ಅವನ ದರ್ಬಾರಿನಲ್ಲಿ ತೆನಾಲಿ ರಾಮ ಎಂಬ ಬುದ್ಧಿವಂತ ಕವಿ ಇದ್ದ. ಅವನ ಚುರುಕು ಬುದ್ಧಿ ಎಲ್ಲರಿಗೂ ಗೊತ್ತಿತ್ತು.

ಒಂದು ದಿನ ರಾಜ ದರ್ಬಾರಿನವರನ್ನು ಕೇಳಿದ, "ಜಗತ್ತಿನ ಅತಿ ಬೆಲೆಬಾಳುವ ನಿಧಿ ಯಾವುದು?"

ಒಬ್ಬ ಮಂತ್ರಿ, "ಚಿನ್ನ ಮಹಾರಾಜ" ಎಂದ. ಇನ್ನೊಬ್ಬ, "ವಜ್ರ ಮತ್ತು ಮುತ್ತು" ಎಂದ. ಮತ್ತೊಬ್ಬ, "ಅಧಿಕಾರ ಮತ್ತು ದೊಡ್ಡ ಸೈನ್ಯ" ಎಂದ.

ರಾಜ ತೆನಾಲಿ ರಾಮನ ಕಡೆ ತಿರುಗಿದ. "ನೀನೇನು ಹೇಳುತ್ತೀಯ?"

ರಾಮ ನಮಸ್ಕರಿಸಿ ಹೇಳಿದ, "ಮಹಾರಾಜ, ಚಿನ್ನವನ್ನು ಕದಿಯಬಹುದು, ವಜ್ರ ಕಳೆದುಹೋಗಬಹುದು, ಸೈನ್ಯ ಸೋಲಬಹುದು. ಆದರೆ ನಾವು ಕಲಿತ ವಿದ್ಯೆ ಯಾವಾಗಲೂ ನಮ್ಮೊಂದಿಗೇ ಇರುತ್ತದೆ. ವಿದ್ಯೆಯೇ ಶ್ರೇಷ್ಠ ನಿಧಿ. ಅದನ್ನು ಯಾರೂ ಕಿತ್ತುಕೊಳ್ಳಲಾರರು."

ರಾಜ ನಕ್ಕು ಒಪ್ಪಿಕೊಂಡ. ಅವನಿಗೆ ತುಂಬಾ ಸಂತೋಷವಾಗಿ, ಪ್ರತಿ ಮಗುವೂ ಓದಲು ಅನುಕೂಲವಾಗುವಂತೆ ರಾಜಧಾನಿಯಲ್ಲಿ ಹೊಸ ಗ್ರಂಥಾಲಯ ಕಟ್ಟಿಸಲು ಆದೇಶಿಸಿದ.

ನೀತಿ: ವಿದ್ಯೆ ಹಂಚಿದಷ್ಟೂ ಬೆಳೆಯುತ್ತದೆ.`,
      },
    ],
  },
  {
    slug: 'visvesvaraya', subject: 'history-culture', from: 5, to: 10, author: 'Jnanaganga Team', collections: ['biographies', 'history-stories'],
    variants: [
      {
        lang: 'en', title: 'Sir M. Visvesvaraya: The Engineer Statesman', description: 'The life of the great engineer who helped build the Krishnaraja Sagara dam.',
        body: `Mokshagundam Visvesvaraya was born on 15 September 1861 in Muddenahalli, a village in present-day Chikkaballapur district of Karnataka. His family was not rich, but young Visvesvaraya loved to study. He worked hard and became an engineer.

He designed smart systems that helped farmers and cities. At Khadakwasla near Pune he introduced automatic sluice gates to save water. He also helped protect the city of Hyderabad from floods.

Later he came back to Mysore as chief engineer. He planned the Krishnaraja Sagara dam on the river Kaveri, which gives water to many farms and towns even today. He later became the Dewan of Mysore, from 1912 to 1918, and helped start new schools, colleges and factories.

Visvesvaraya believed in discipline, honesty and hard work. He received the Bharat Ratna, India's highest civilian honour, in 1955. He lived to be 101 years old.

His birthday, 15 September, is celebrated as Engineers' Day in India.

Think about it: what problem in your village or town would you like to solve one day?`,
      },
      {
        lang: 'kn', title: 'ಸರ್ ಎಂ. ವಿಶ್ವೇಶ್ವರಯ್ಯ', description: 'ಕೃಷ್ಣರಾಜ ಸಾಗರ ಅಣೆಕಟ್ಟಿನ ಯೋಜನೆ ರೂಪಿಸಿದ ಮಹಾನ್ ಎಂಜಿನಿಯರ್ ಅವರ ಜೀವನ.',
        body: `ಮೋಕ್ಷಗುಂಡಂ ವಿಶ್ವೇಶ್ವರಯ್ಯ ಅವರು 1861ರ ಸೆಪ್ಟೆಂಬರ್ 15ರಂದು ಈಗಿನ ಚಿಕ್ಕಬಳ್ಳಾಪುರ ಜಿಲ್ಲೆಯ ಮುದ್ದೇನಹಳ್ಳಿಯಲ್ಲಿ ಜನಿಸಿದರು. ಅವರ ಕುಟುಂಬ ಶ್ರೀಮಂತವಾಗಿರಲಿಲ್ಲ. ಆದರೆ ಚಿಕ್ಕಂದಿನಿಂದಲೇ ಅವರಿಗೆ ಓದುವ ಆಸಕ್ತಿ ಇತ್ತು. ಕಷ್ಟಪಟ್ಟು ಓದಿ ಅವರು ಎಂಜಿನಿಯರ್ ಆದರು.

ರೈತರಿಗೆ ಮತ್ತು ನಗರಗಳಿಗೆ ಸಹಾಯ ಮಾಡುವ ಅನೇಕ ಯೋಜನೆಗಳನ್ನು ಅವರು ರೂಪಿಸಿದರು. ಪುಣೆಯ ಬಳಿಯ ಖಡಕ್ವಾಸ್ಲಾದಲ್ಲಿ ನೀರನ್ನು ಉಳಿಸಲು ಸ್ವಯಂಚಾಲಿತ ಬಾಗಿಲುಗಳನ್ನು ಅಳವಡಿಸಿದರು. ಹೈದರಾಬಾದ್ ನಗರವನ್ನು ಪ್ರವಾಹದಿಂದ ರಕ್ಷಿಸಲು ಸಹ ಸಹಾಯ ಮಾಡಿದರು.

ನಂತರ ಅವರು ಮೈಸೂರಿಗೆ ಮುಖ್ಯ ಎಂಜಿನಿಯರ್ ಆಗಿ ಬಂದರು. ಕಾವೇರಿ ನದಿಗೆ ಕೃಷ್ಣರಾಜ ಸಾಗರ ಅಣೆಕಟ್ಟನ್ನು ಯೋಜಿಸಿದರು. ಅದು ಇಂದಿಗೂ ಅನೇಕ ಹೊಲ ಮತ್ತು ಊರುಗಳಿಗೆ ನೀರು ನೀಡುತ್ತಿದೆ. 1912ರಿಂದ 1918ರವರೆಗೆ ಅವರು ಮೈಸೂರಿನ ದಿವಾನರಾಗಿದ್ದರು. ಆಗ ಹೊಸ ಶಾಲೆ, ಕಾಲೇಜು ಮತ್ತು ಕಾರ್ಖಾನೆಗಳು ಆರಂಭವಾದವು.

ಶಿಸ್ತು, ಪ್ರಾಮಾಣಿಕತೆ ಮತ್ತು ಶ್ರಮವನ್ನು ಅವರು ನಂಬಿದ್ದರು. 1955ರಲ್ಲಿ ಅವರಿಗೆ ಭಾರತ ರತ್ನ ಪ್ರಶಸ್ತಿ ದೊರೆಯಿತು. ಅವರು 101 ವರ್ಷ ಬದುಕಿದ್ದರು.

ಅವರ ಜನ್ಮದಿನವಾದ ಸೆಪ್ಟೆಂಬರ್ 15ನ್ನು ಭಾರತದಲ್ಲಿ ಎಂಜಿನಿಯರ್ಗಳ ದಿನವಾಗಿ ಆಚರಿಸುತ್ತಾರೆ.

ಯೋಚಿಸಿ: ನಿಮ್ಮ ಊರಿನ ಯಾವ ಸಮಸ್ಯೆಯನ್ನು ನೀವು ಮುಂದೆ ಪರಿಹರಿಸಲು ಬಯಸುತ್ತೀರಿ?`,
      },
    ],
  },
  {
    slug: 'kittur-chennamma', subject: 'history-culture', from: 5, to: 10, author: 'Jnanaganga Team', collections: ['biographies', 'history-stories'],
    variants: [
      {
        lang: 'en', title: 'Rani Chennamma of Kittur', description: 'The brave queen who stood up to the British East India Company in 1824.',
        body: `Chennamma was born in 1778 in the village of Kakati in present-day Belagavi district. As a girl she learned horse riding, sword fighting and archery. She married Raja Mallasarja, the ruler of Kittur.

After the Raja and later their son passed away, Chennamma adopted a child named Shivalingappa so that the kingdom could have an heir. The British East India Company did not accept this and wanted to take over Kittur.

Rani Chennamma refused. In 1824 she led her soldiers against the British. In the first battle at Kittur in October 1824, her army defeated the British forces and she became a symbol of courage.

The British came back with a larger army. Kittur finally fell, and the Rani was held in the fort at Bailhongal, where she passed away in 1829. Her trusted commander Sangolli Rayanna continued to fight for some time.

Today Rani Chennamma is remembered as one of the first Indian rulers to rise against British rule. Every year the Kittur Utsav is celebrated in her honour.

Think about it: what does courage mean to you?`,
      },
      {
        lang: 'kn', title: 'ಕಿತ್ತೂರು ರಾಣಿ ಚೆನ್ನಮ್ಮ', description: '1824ರಲ್ಲಿ ಬ್ರಿಟಿಷರ ವಿರುದ್ಧ ಹೋರಾಡಿದ ವೀರ ರಾಣಿಯ ಕಥೆ.',
        body: `ಚೆನ್ನಮ್ಮ 1778ರಲ್ಲಿ ಈಗಿನ ಬೆಳಗಾವಿ ಜಿಲ್ಲೆಯ ಕಾಕತಿ ಗ್ರಾಮದಲ್ಲಿ ಜನಿಸಿದರು. ಬಾಲ್ಯದಿಂದಲೇ ಕುದುರೆ ಸವಾರಿ, ಕತ್ತಿವರಸೆ ಮತ್ತು ಬಿಲ್ವಿದ್ಯೆ ಕಲಿತರು. ಅವರು ಕಿತ್ತೂರಿನ ರಾಜ ಮಲ್ಲಸರ್ಜರನ್ನು ವಿವಾಹವಾದರು.

ರಾಜ ಮತ್ತು ನಂತರ ಅವರ ಮಗ ತೀರಿಕೊಂಡ ಮೇಲೆ, ರಾಜ್ಯಕ್ಕೆ ಉತ್ತರಾಧಿಕಾರಿ ಇರಲಿ ಎಂದು ಚೆನ್ನಮ್ಮ ಶಿವಲಿಂಗಪ್ಪ ಎಂಬ ಮಗುವನ್ನು ದತ್ತು ತೆಗೆದುಕೊಂಡರು. ಆದರೆ ಬ್ರಿಟಿಷ್ ಈಸ್ಟ್ ಇಂಡಿಯಾ ಕಂಪನಿ ಇದನ್ನು ಒಪ್ಪಲಿಲ್ಲ. ಕಿತ್ತೂರನ್ನು ವಶಪಡಿಸಿಕೊಳ್ಳಲು ಬಯಸಿತು.

ರಾಣಿ ಚೆನ್ನಮ್ಮ ಒಪ್ಪಲಿಲ್ಲ. 1824ರಲ್ಲಿ ಅವರು ತಮ್ಮ ಸೈನಿಕರೊಂದಿಗೆ ಬ್ರಿಟಿಷರ ವಿರುದ್ಧ ಹೋರಾಡಿದರು. 1824ರ ಅಕ್ಟೋಬರ್ನಲ್ಲಿ ನಡೆದ ಮೊದಲ ಯುದ್ಧದಲ್ಲಿ ಅವರ ಸೈನ್ಯ ಬ್ರಿಟಿಷರನ್ನು ಸೋಲಿಸಿತು. ಅವರು ಧೈರ್ಯದ ಸಂಕೇತವಾದರು.

ಬ್ರಿಟಿಷರು ದೊಡ್ಡ ಸೈನ್ಯದೊಂದಿಗೆ ಮತ್ತೆ ಬಂದರು. ಕೊನೆಗೆ ಕಿತ್ತೂರು ಸೋತಿತು. ರಾಣಿಯನ್ನು ಬೈಲಹೊಂಗಲದ ಕೋಟೆಯಲ್ಲಿ ಬಂಧಿಸಲಾಯಿತು. ಅಲ್ಲಿಯೇ 1829ರಲ್ಲಿ ಅವರು ನಿಧನರಾದರು. ಅವರ ನಂಬಿಕೆಯ ಸೇನಾನಿ ಸಂಗೊಳ್ಳಿ ರಾಯಣ್ಣ ಮುಂದೆಯೂ ಕೆಲಕಾಲ ಹೋರಾಟ ಮುಂದುವರಿಸಿದರು.

ಬ್ರಿಟಿಷರ ವಿರುದ್ಧ ಮೊದಲು ಎದ್ದ ಭಾರತೀಯ ದೊರೆಗಳಲ್ಲಿ ರಾಣಿ ಚೆನ್ನಮ್ಮ ಒಬ್ಬರು ಎಂದು ಇಂದಿಗೂ ನೆನಪಿಸಿಕೊಳ್ಳುತ್ತೇವೆ. ಪ್ರತಿ ವರ್ಷ ಅವರ ಗೌರವಾರ್ಥ ಕಿತ್ತೂರು ಉತ್ಸವ ನಡೆಯುತ್ತದೆ.

ಯೋಚಿಸಿ: ನಿಮಗೆ ಧೈರ್ಯ ಎಂದರೆ ಏನು?`,
      },
    ],
  },
  {
    slug: 'kuvempu', subject: 'history-culture', from: 5, to: 10, author: 'Jnanaganga Team', collections: ['biographies'],
    variants: [
      {
        lang: 'kn', title: 'ರಾಷ್ಟ್ರಕವಿ ಕುವೆಂಪು', description: 'ಕನ್ನಡದ ಮಹಾನ್ ಕವಿ ಕುವೆಂಪು ಅವರ ಜೀವನ ಕಥೆ.',
        body: `ಕುವೆಂಪು ಅವರ ಪೂರ್ಣ ಹೆಸರು ಕುಪ್ಪಳ್ಳಿ ವೆಂಕಟಪ್ಪ ಪುಟ್ಟಪ್ಪ. ಅವರು 1904ರ ಡಿಸೆಂಬರ್ 29ರಂದು ಶಿವಮೊಗ್ಗ ಜಿಲ್ಲೆಯ ಹಿರೇಕೊಡಿಗೆಯಲ್ಲಿ ಜನಿಸಿದರು. ಬಾಲ್ಯವನ್ನು ಮಲೆನಾಡಿನ ಕುಪ್ಪಳ್ಳಿಯ ಹಸಿರು ಕಾಡು ಮತ್ತು ಬೆಟ್ಟಗಳ ನಡುವೆ ಕಳೆದರು. ಪ್ರಕೃತಿ ಅವರ ಕಾವ್ಯಕ್ಕೆ ದೊಡ್ಡ ಸ್ಫೂರ್ತಿಯಾಯಿತು.

ಅವರು ಕವಿ, ಕಾದಂಬರಿಕಾರ, ನಾಟಕಕಾರ ಮತ್ತು ಶಿಕ್ಷಣ ತಜ್ಞರಾಗಿದ್ದರು. ಮೈಸೂರು ವಿಶ್ವವಿದ್ಯಾನಿಲಯದ ಕುಲಪತಿಯಾಗಿ ಕೆಲಸ ಮಾಡಿದರು.

ಅವರ ಮಹಾಕಾವ್ಯ ಶ್ರೀ ರಾಮಾಯಣ ದರ್ಶನಂ ಕನ್ನಡ ಸಾಹಿತ್ಯದ ಅಮೂಲ್ಯ ಕೃತಿ. ಇದಕ್ಕಾಗಿ ಅವರಿಗೆ 1967ರಲ್ಲಿ ಜ್ಞಾನಪೀಠ ಪ್ರಶಸ್ತಿ ದೊರೆಯಿತು. ಅವರನ್ನು ರಾಷ್ಟ್ರಕವಿ ಎಂದು ಗೌರವಿಸಲಾಯಿತು.

ಅವರು ಬರೆದ ನಾಡಗೀತೆ "ಜಯ ಭಾರತ ಜನನಿಯ ತನುಜಾತೆ" ಇಂದು ಕರ್ನಾಟಕದ ನಾಡಗೀತೆಯಾಗಿ ಹಾಡಲ್ಪಡುತ್ತದೆ. ಅವರು "ವಿಶ್ವಮಾನವ" ಆಗಿ ಎಲ್ಲರನ್ನೂ ಪ್ರೀತಿಸಬೇಕು ಎಂದು ಸಂದೇಶ ನೀಡಿದರು.

ಯೋಚಿಸಿ: ನಿಮ್ಮ ಊರಿನ ಪ್ರಕೃತಿಯ ಬಗ್ಗೆ ಒಂದು ಚಿಕ್ಕ ಕವನ ಬರೆಯಬಲ್ಲಿರಾ?`,
      },
      {
        lang: 'en', title: 'Kuvempu: The Poet of Karnataka', description: 'The life of the great Kannada poet who wrote the state anthem.',
        body: `Kuvempu, whose full name was Kuppalli Venkatappa Puttappa, was born on 29 December 1904 in Hirekodige in Shivamogga district. He grew up among the green forests and hills of the Malnad region. Nature became the greatest inspiration for his poetry.

He was a poet, novelist, playwright and educator. He also served as the Vice-Chancellor of the University of Mysore.

His epic poem Sri Ramayana Darshanam is a treasure of Kannada literature, and in 1967 it earned him the Jnanpith Award. He was honoured with the title Rashtrakavi, the national poet.

His poem "Jaya Bharata Jananiya Tanujate" is sung as the state anthem of Karnataka. Kuvempu taught the idea of the "Vishwa Manava", a universal human who loves everyone.

Think about it: can you write a short poem about the nature around your village?`,
      },
    ],
  },
  {
    slug: 'hare-tortoise', subject: 'stories-literature', from: 1, to: 5, author: 'Retold from Aesop (public domain)', collections: ['moral-stories', 'illustrated'],
    variants: [{
      lang: 'en', title: 'The Hare and the Tortoise', description: 'A slow and steady tortoise wins a race against a proud hare.',
      body: `A hare was very proud of how fast he could run. He laughed at the tortoise. "You walk so slowly! Do you ever get anywhere?"

The tortoise smiled. "Let us have a race. I will race you to the big banyan tree."

The animals gathered to watch. "Ready, steady, go!" shouted the sparrow.

The hare zoomed ahead and was soon far away. He looked back and could not even see the tortoise. "I have lots of time," he thought. "I will take a short nap under this tree."

The tortoise kept walking, slowly and steadily, without stopping. Step by step he passed the sleeping hare.

When the hare woke up, he ran as fast as he could. But it was too late. The tortoise was already at the banyan tree, and all the animals were cheering.

Moral: Slow and steady wins the race. Never be proud, and never give up.`,
    }],
  },
  {
    slug: 'little-seed', subject: 'science', from: 1, to: 5, author: 'Jnanaganga Team', collections: ['science-stories', 'illustrated'],
    variants: [
      {
        lang: 'en', title: 'The Little Seed', description: 'Follow a tiny seed as it becomes a big flowering plant.',
        body: `Deep in the soil, a little seed was sleeping. It was dark and quiet there.

One morning, rain fell. Drip, drip, drip! The soil became wet and soft. The seed felt the cool water and woke up. "What is happening?" it wondered.

The seed drank the water and began to swell. Then its shell cracked open and a tiny white root pushed down into the soil. The root held on tight.

Next, a small green shoot grew upward. It wanted to find the light. Up, up, up it went, until it popped out of the soil into the warm sunshine.

"Hello, world!" said the little plant.

Every day the sun warmed it, and the rain gave it water. Its leaves opened wide to catch the sunlight. Soon, a bright yellow flower bloomed. A bee came to visit and sipped sweet nectar.

The flower made new seeds. And one day, the wind carried those seeds far away to start the story again.

What a seed needs: soil, water, air and sunlight. Can you grow one on your classroom window?`,
      },
      {
        lang: 'kn', title: 'ಪುಟ್ಟ ಬೀಜ', description: 'ಸಣ್ಣ ಬೀಜ ದೊಡ್ಡ ಹೂವಿನ ಗಿಡವಾಗಿ ಬೆಳೆಯುವ ಕಥೆ.',
        body: `ಮಣ್ಣಿನ ಆಳದಲ್ಲಿ ಒಂದು ಪುಟ್ಟ ಬೀಜ ಮಲಗಿತ್ತು. ಅಲ್ಲಿ ಕತ್ತಲೆ ಮತ್ತು ಶಾಂತವಾಗಿತ್ತು.

ಒಂದು ದಿನ ಬೆಳಿಗ್ಗೆ ಮಳೆ ಬಂತು. ಪಟ ಪಟ ಪಟ! ಮಣ್ಣು ಒದ್ದೆಯಾಗಿ ಮೃದುವಾಯಿತು. ತಂಪಾದ ನೀರು ತಾಗಿದಾಗ ಬೀಜಕ್ಕೆ ಎಚ್ಚರವಾಯಿತು. "ಏನಾಗುತ್ತಿದೆ?" ಎಂದು ಅದು ಆಶ್ಚರ್ಯಪಟ್ಟಿತು.

ಬೀಜ ನೀರು ಕುಡಿದು ಊದಿಕೊಂಡಿತು. ನಂತರ ಅದರ ಕವಚ ಒಡೆದು ಒಂದು ಪುಟ್ಟ ಬಿಳಿ ಬೇರು ಮಣ್ಣಿನೊಳಗೆ ಇಳಿಯಿತು. ಬೇರು ಗಟ್ಟಿಯಾಗಿ ಹಿಡಿದುಕೊಂಡಿತು.

ಆಮೇಲೆ ಒಂದು ಹಸಿರು ಚಿಗುರು ಮೇಲಕ್ಕೆ ಬೆಳೆಯಿತು. ಅದಕ್ಕೆ ಬೆಳಕು ಬೇಕಾಗಿತ್ತು. ಮೇಲೆ ಮೇಲೆ ಬೆಳೆದು ಮಣ್ಣಿನಿಂದ ಹೊರಬಂದು ಬೆಚ್ಚಗಿನ ಬಿಸಿಲನ್ನು ಕಂಡಿತು.

"ನಮಸ್ಕಾರ ಜಗತ್ತೇ!" ಎಂದಿತು ಪುಟ್ಟ ಗಿಡ.

ಪ್ರತಿದಿನ ಸೂರ್ಯ ಬೆಚ್ಚಗೆ ಮಾಡಿದ, ಮಳೆ ನೀರು ಕೊಟ್ಟಿತು. ಎಲೆಗಳು ಅಗಲವಾಗಿ ಬಿಚ್ಚಿ ಬೆಳಕನ್ನು ಹಿಡಿದವು. ಕೆಲವೇ ದಿನಗಳಲ್ಲಿ ಒಂದು ಹಳದಿ ಹೂವು ಅರಳಿತು. ಒಂದು ದುಂಬಿ ಬಂದು ಸಿಹಿ ಮಕರಂದ ಹೀರಿತು.

ಹೂವು ಹೊಸ ಬೀಜಗಳನ್ನು ಕೊಟ್ಟಿತು. ಒಂದು ದಿನ ಗಾಳಿ ಆ ಬೀಜಗಳನ್ನು ದೂರ ದೂರಕ್ಕೆ ಒಯ್ದು ಕಥೆ ಮತ್ತೆ ಶುರುವಾಯಿತು.

ಬೀಜಕ್ಕೆ ಬೇಕಾದದ್ದು: ಮಣ್ಣು, ನೀರು, ಗಾಳಿ ಮತ್ತು ಬೆಳಕು. ನಿಮ್ಮ ತರಗತಿಯ ಕಿಟಕಿಯಲ್ಲಿ ಒಂದು ಬೀಜ ಬೆಳೆಸಬಲ್ಲಿರಾ?`,
      },
    ],
  },
  {
    slug: 'blue-sky', subject: 'science', from: 4, to: 8, author: 'Jnanaganga Team', collections: ['science-stories'],
    variants: [
      {
        lang: 'en', title: 'Why Is the Sky Blue?', description: 'A simple science story about sunlight, air and the colours of the sky.',
        body: `Meena looked up at the sky and asked her grandfather, "Ajja, why is the sky blue?"

Her grandfather smiled. "Here is a secret, Meena. Sunlight looks white, but it is really made of many colours mixed together: red, orange, yellow, green, blue and violet. You can see them in a rainbow."

"When sunlight enters the air, it bumps into tiny particles of gas. Blue light has a short wave, so it gets scattered all around the sky much more than red light. So wherever you look, some blue light reaches your eyes."

"Then why is the sky red in the evening?" asked Meena.

"At sunset the Sun is low, and its light must travel through much more air to reach you. Most of the blue is scattered away on the way. The red and orange light that remains gives us beautiful evening colours."

Meena clapped. "So the sky is not painted. It is science!"

Try this: shine a torch through a glass of water with a few drops of milk. Look from the side and from the front. What colours do you see?`,
      },
      {
        lang: 'kn', title: 'ಆಕಾಶ ನೀಲಿ ಏಕೆ?', description: 'ಸೂರ್ಯನ ಬೆಳಕು, ಗಾಳಿ ಮತ್ತು ಆಕಾಶದ ಬಣ್ಣಗಳ ಬಗ್ಗೆ ಸರಳ ವಿಜ್ಞಾನ ಕಥೆ.',
        body: `ಮೀನಾ ಆಕಾಶವನ್ನು ನೋಡಿ ತನ್ನ ಅಜ್ಜನನ್ನು ಕೇಳಿದಳು, "ಅಜ್ಜ, ಆಕಾಶ ನೀಲಿ ಏಕೆ?"

ಅಜ್ಜ ನಕ್ಕರು. "ಒಂದು ಗುಟ್ಟು ಹೇಳುತ್ತೇನೆ ಮೀನಾ. ಸೂರ್ಯನ ಬೆಳಕು ಬಿಳಿ ಎಂದು ಕಾಣುತ್ತದೆ. ಆದರೆ ಅದರಲ್ಲಿ ಕೆಂಪು, ಕಿತ್ತಳೆ, ಹಳದಿ, ಹಸಿರು, ನೀಲಿ, ನೇರಳೆ ಬಣ್ಣಗಳು ಬೆರೆತಿವೆ. ಮಳೆಬಿಲ್ಲಿನಲ್ಲಿ ಅವನ್ನು ಕಾಣಬಹುದು."

"ಬೆಳಕು ಗಾಳಿಯೊಳಗೆ ಬಂದಾಗ ಗಾಳಿಯ ಸೂಕ್ಷ್ಮ ಕಣಗಳಿಗೆ ತಾಗುತ್ತದೆ. ನೀಲಿ ಬೆಳಕಿನ ಅಲೆ ಚಿಕ್ಕದು. ಆದ್ದರಿಂದ ಅದು ಕೆಂಪು ಬೆಳಕಿಗಿಂತ ಹೆಚ್ಚಾಗಿ ಆಕಾಶದ ತುಂಬಾ ಚದುರುತ್ತದೆ. ಹಾಗಾಗಿ ನಾವು ಎಲ್ಲಿ ನೋಡಿದರೂ ನೀಲಿ ಬೆಳಕು ನಮ್ಮ ಕಣ್ಣಿಗೆ ಬರುತ್ತದೆ."

"ಮತ್ತೆ ಸಂಜೆ ಆಕಾಶ ಕೆಂಪಾಗುವುದು ಯಾಕೆ?" ಎಂದು ಮೀನಾ ಕೇಳಿದಳು.

"ಸೂರ್ಯಾಸ್ತದ ವೇಳೆ ಸೂರ್ಯ ಕೆಳಗಿರುತ್ತಾನೆ. ಅವನ ಬೆಳಕು ನಮ್ಮನ್ನು ತಲುಪಲು ಹೆಚ್ಚು ಗಾಳಿಯ ಮೂಲಕ ಬರಬೇಕು. ದಾರಿಯಲ್ಲಿ ಹೆಚ್ಚಿನ ನೀಲಿ ಬೆಳಕು ಚದುರಿಹೋಗುತ್ತದೆ. ಉಳಿದ ಕೆಂಪು ಮತ್ತು ಕಿತ್ತಳೆ ಬೆಳಕು ಸಂಜೆಗೆ ಸುಂದರ ಬಣ್ಣ ನೀಡುತ್ತದೆ."

ಮೀನಾ ಚಪ್ಪಾಳೆ ತಟ್ಟಿದಳು. "ಹಾಗಾದರೆ ಆಕಾಶಕ್ಕೆ ಯಾರೂ ಬಣ್ಣ ಹಚ್ಚಿಲ್ಲ. ಇದು ವಿಜ್ಞಾನ!"

ನೀವೂ ಪ್ರಯತ್ನಿಸಿ: ನೀರಿನ ಲೋಟಕ್ಕೆ ಸ್ವಲ್ಪ ಹಾಲು ಹಾಕಿ ಟಾರ್ಚ್ ಬೆಳಕು ಹಾಯಿಸಿ. ಪಕ್ಕದಿಂದ ಮತ್ತು ಮುಂದಿನಿಂದ ನೋಡಿ. ಯಾವ ಬಣ್ಣ ಕಾಣುತ್ತದೆ?`,
      },
    ],
  },
  {
    slug: 'honest-woodcutter', subject: 'stories-literature', from: 3, to: 7, author: 'Folk tale retold', collections: ['moral-stories', 'folk-tales'],
    variants: [{
      lang: 'en', title: 'The Honest Woodcutter', description: 'A poor woodcutter is rewarded for telling the truth.',
      body: `Ramu was a poor woodcutter who lived near a river. Every day he cut wood in the forest and sold it in the market to buy food for his family.

One day, while he was cutting a branch near the river, his iron axe slipped from his hand and fell into the deep water. Ramu was sad. "That axe was all I had. How will I earn now?" he cried.

Suddenly, a kind river spirit appeared. She held up a shining golden axe. "Is this your axe?" she asked.

Ramu looked and shook his head. "No, mother. My axe was plain and old."

The spirit dived again and brought a silver axe. "Is this yours?"

"No, that is not mine either," said Ramu.

She dived a third time and brought back his old iron axe. Ramu's face lit up. "Yes! That is mine. Thank you!"

The spirit smiled. "You are honest, Ramu. I will give you all three axes as a reward."

Ramu thanked her and went home happy. His honesty had made him rich.

Moral: Honesty is always the best policy.`,
    }],
  },
];
