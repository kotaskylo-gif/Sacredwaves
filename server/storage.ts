import { type User, type InsertUser, type SacredSound, type InsertSacredSound, type Teaching, type InsertTeaching } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Sacred Sounds methods
  getAllSacredSounds(): Promise<SacredSound[]>;
  getSacredSound(id: string): Promise<SacredSound | undefined>;
  createSacredSound(sound: InsertSacredSound): Promise<SacredSound>;
  
  // Teachings methods
  getAllTeachings(): Promise<Teaching[]>;
  getTeaching(id: string): Promise<Teaching | undefined>;
  getTeachingsBySoundId(soundId: string): Promise<Teaching[]>;
  createTeaching(teaching: InsertTeaching): Promise<Teaching>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private sacredSounds: Map<string, SacredSound>;
  private teachings: Map<string, Teaching>;

  constructor() {
    this.users = new Map();
    this.sacredSounds = new Map();
    this.teachings = new Map();
    this.seedData();
  }

  // Seed initial data
  private seedData() {
    // Sacred Sounds
    const sounds: InsertSacredSound[] = [
      {
        name: "Om (Aum)",
        symbol: "ॐ",
        origin: "Ancient India - Hinduism & Buddhism",
        description: "The primordial sound of the universe, representing the essence of ultimate reality and consciousness.",
        meaning: "Om represents the three states of consciousness: waking, dreaming, and deep sleep, plus the transcendent fourth state.",
        pronunciation: "AH-OO-MM (three syllables merged into one)",
        imageUrl: "om",
        frequency: "432 Hz - Universal resonance frequency",
      },
      {
        name: "Hu",
        symbol: "هو",
        origin: "Sufism - Islamic Mysticism",
        description: "The divine breath, considered the most ancient name of God in Sufi tradition.",
        meaning: "Hu is believed to be the sound of the divine essence, the breath of God that animates all creation.",
        pronunciation: "HOOO (elongated, like wind)",
        imageUrl: "hu",
        frequency: "528 Hz - Love and transformation frequency",
      },
      {
        name: "So Hum",
        symbol: "सो हम्",
        origin: "Ancient India - Vedic Tradition",
        description: "The natural sound of the breath, meaning 'I am That' - identifying oneself with the universal consciousness.",
        meaning: "So Hum affirms the unity of individual soul with universal consciousness. 'So' on inhalation, 'Hum' on exhalation.",
        pronunciation: "SO (inhale) HUM (exhale)",
        imageUrl: "flower",
        frequency: "Natural breath rhythm",
      },
      {
        name: "Nam-myoho-renge-kyo",
        symbol: "南無妙法蓮華經",
        origin: "Buddhism - Nichiren tradition",
        description: "The devotion to the Mystic Law of cause and effect through sound, based on the Lotus Sutra.",
        meaning: "Nam means devotion, Myoho is the Mystic Law, Renge represents cause and effect (lotus flower), Kyo is sound or teaching.",
        pronunciation: "NAM-MYO-HO-REN-GE-KYO",
        imageUrl: "yantra",
        frequency: "Rhythmic chanting frequency",
      },
      {
        name: "Shalom",
        symbol: "שָׁלוֹם",
        origin: "Ancient Hebrew - Judaism",
        description: "Sacred word meaning peace, completeness, and wholeness in Hebrew tradition.",
        meaning: "Shalom represents not just absence of conflict, but total harmony, prosperity, and divine blessing.",
        pronunciation: "shah-LOHM",
        imageUrl: "bowl",
        frequency: "Peace resonance",
      },
      {
        name: "Amen",
        symbol: "آمين",
        origin: "Ancient Semitic - Judaism, Christianity, Islam",
        description: "A declaration of affirmation meaning 'so be it' or 'truly', used across Abrahamic traditions.",
        meaning: "Amen affirms truth and seals prayers with conviction, connecting human intention with divine will.",
        pronunciation: "AH-MEN or AY-MEN",
        imageUrl: "om",
        frequency: "Affirmation frequency",
      },
    ];

    sounds.forEach((sound) => {
      const id = randomUUID();
      this.sacredSounds.set(id, { ...sound, id });
    });

    // Teachings
    const teachings: Array<Omit<InsertTeaching, 'soundId'> & { soundName: string }> = [
      {
        soundName: "Om (Aum)",
        title: "The Cosmic Vibration",
        content: `The Om sound is considered the primordial vibration from which the entire universe emanated. When chanted, it creates a resonance that aligns the practitioner with cosmic consciousness.

In reverse, Om reveals hidden harmonic layers that ancient yogis discovered through deep meditation. The backwards sound mirrors the journey of consciousness returning to its source - the path of spiritual realization.

The three syllables A-U-M represent creation, preservation, and dissolution - the eternal cycle of existence.`,
        category: "Foundational Sounds",
        order: 1,
      },
      {
        soundName: "Hu",
        title: "The Divine Breath",
        content: `Hu is considered the most ancient name of God in Sufi mysticism. It represents the breath of life that animates all creation. Unlike other divine names, Hu is not a word but a pure sound - the exhale of the divine into manifestation.

When reversed, Hu becomes an inhalation - drawing the seeker back into unity with the source. This backward journey represents the mystic path of annihilation of the ego (fana) and subsistence in God (baqa).

Sufi masters have used this sound in zikr (remembrance) practices for millennia, discovering that its vibration purifies the heart and awakens divine love.`,
        category: "Foundational Sounds",
        order: 2,
      },
      {
        soundName: "So Hum",
        title: "Breath as Mantra",
        content: `So Hum is unique among mantras because it occurs naturally with every breath. 'So' rides on the inhalation, 'Hum' on the exhalation. This makes it the most effortless meditation practice - simply becoming aware of what is already happening.

The phrase means "I am That" - a recognition of unity between individual consciousness and universal consciousness. When you reverse this sound, you reverse the direction of identification - from individual to universal, from separation to unity.

Ancient Vedic seers discovered that this natural mantra repeats 21,600 times daily with our breathing, creating a continuous thread of divine remembrance.`,
        category: "Breath & Sound",
        order: 1,
      },
      {
        soundName: "Nam-myoho-renge-kyo",
        title: "The Mystic Law in Sound",
        content: `This powerful chant encapsulates the essence of the Lotus Sutra, one of Buddhism's most profound teachings. Each syllable carries layers of meaning:

Nam (devotion) - Complete surrender to the truth
Myoho (Mystic Law) - The unfathomable law governing all phenomena
Renge (lotus flower) - Simultaneous cause and effect
Kyo (sutra/teaching) - The sound that transmits wisdom

When reversed, this mantra reveals the return journey from manifestation back to the source. The lotus, which blooms in mud while remaining pure, symbolizes enlightenment emerging from the midst of suffering.

Nichiren Buddhist practitioners report that consistent chanting creates profound life transformation, revealing the inseparability of cause and effect.`,
        category: "Buddhist Wisdom",
        order: 1,
      },
      {
        soundName: "Shalom",
        title: "Peace Beyond Understanding",
        content: `Shalom is far more than a greeting - it is an invocation of total harmony. The Hebrew root shalem means "complete" or "whole." To wish someone Shalom is to bless them with wholeness of being.

The sound structure of Shalom creates a sibilant opening (Sha) that softens into a resonant close (lom), mirroring the journey from chaos to peace. In reverse, it becomes an opening - from peace outward into action in the world.

In Kabbalistic tradition, Shalom is considered one of the names of God, representing the divine quality of bringing all opposites into harmonious unity.`,
        category: "Sacred Words",
        order: 1,
      },
      {
        soundName: "Amen",
        title: "The Seal of Truth",
        content: `Amen appears across Judaism, Christianity, and Islam - one of the few sounds that bridges all Abrahamic traditions. Its root AMN means "to be firm, established, certain."

When you say Amen, you seal a prayer or affirmation with conviction. The sound begins with the open vowel A (alpha, beginning) and closes with M and N - nasal sounds that resonate in the skull, quite literally making the truth reverberate in your being.

Reversed, Amen becomes an opening rather than a closing - an invitation rather than a seal. Some mystics suggest that the backward Amen represents the divine response to human prayer, creating a sacred dialogue.`,
        category: "Sacred Words",
        order: 2,
      },
      {
        soundName: "Om (Aum)",
        title: "Scientific Perspectives on Om",
        content: `Modern research has revealed fascinating aspects of the Om sound:

1. Brain Synchronization: MRI studies show that chanting Om synchronizes brain hemispheres and activates the vagus nerve, creating parasympathetic relaxation.

2. Harmonic Resonance: The sound of Om creates standing waves at approximately 432 Hz, a frequency found throughout nature.

3. Phonological Completeness: Om begins with 'A' (the first sound humans can make) and ends with 'M' (the last sound before silence), encompassing the full spectrum of vocalization.

When analyzed in reverse, Om reveals harmonic overtones that weren't apparent in forward play - suggesting that ancient practitioners may have discovered these through intuitive awareness.`,
        category: "Modern Insights",
        order: 1,
      },
      {
        soundName: "Hu",
        title: "The Physics of Sacred Sound",
        content: `The Hu sound creates unique acoustic properties:

The sustained 'ooo' sound generates strong low-frequency vibrations that resonate in the chest and abdomen, creating measurable physiological effects including:
- Reduced heart rate variability
- Lowered cortisol levels
- Increased alpha and theta brain waves

When reversed, the Hu sound reveals an implosive quality rather than explosive - the vibration draws inward rather than emanating outward. This mirrors the mystical concept of divine contraction (tzimtzum in Kabbalah) - the idea that creation requires God to withdraw to make space for the universe.`,
        category: "Modern Insights",
        order: 2,
      },
    ];

    // Map sound names to IDs and create teachings
    const soundNameToId = new Map<string, string>();
    this.sacredSounds.forEach((sound, id) => {
      soundNameToId.set(sound.name, id);
    });

    teachings.forEach((teaching) => {
      const soundId = soundNameToId.get(teaching.soundName);
      if (soundId) {
        const id = randomUUID();
        const { soundName, ...teachingData } = teaching;
        this.teachings.set(id, {
          ...teachingData,
          soundId,
          id,
        });
      }
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Sacred Sounds methods
  async getAllSacredSounds(): Promise<SacredSound[]> {
    return Array.from(this.sacredSounds.values());
  }

  async getSacredSound(id: string): Promise<SacredSound | undefined> {
    return this.sacredSounds.get(id);
  }

  async createSacredSound(insertSound: InsertSacredSound): Promise<SacredSound> {
    const id = randomUUID();
    const sound: SacredSound = { ...insertSound, id };
    this.sacredSounds.set(id, sound);
    return sound;
  }

  // Teachings methods
  async getAllTeachings(): Promise<Teaching[]> {
    return Array.from(this.teachings.values());
  }

  async getTeaching(id: string): Promise<Teaching | undefined> {
    return this.teachings.get(id);
  }

  async getTeachingsBySoundId(soundId: string): Promise<Teaching[]> {
    return Array.from(this.teachings.values()).filter(
      (teaching) => teaching.soundId === soundId,
    );
  }

  async createTeaching(insertTeaching: InsertTeaching): Promise<Teaching> {
    const id = randomUUID();
    const teaching: Teaching = { ...insertTeaching, id };
    this.teachings.set(id, teaching);
    return teaching;
  }
}

export const storage = new MemStorage();
