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
      this.sacredSounds.set(id, { 
        ...sound, 
        id,
        imageUrl: sound.imageUrl ?? null,
        frequency: sound.frequency ?? null
      });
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
      {
        soundName: "Om (Aum)",
        title: "Historical Origins of Om",
        content: `The Om sound's documented history spans over 3,500 years:

**Vedic Period (1500-500 BCE)**
Om first appears in the Rigveda, humanity's oldest religious text. The syllable was considered so sacred that its true pronunciation was transmitted only orally from guru to student.

**Upanishadic Philosophy (800-200 BCE)**
The Mandukya Upanishad dedicates its entire text to analyzing Om, breaking it into A-U-M representing:
- A: Waking consciousness (Vaishvanara)
- U: Dream consciousness (Taijasa)  
- M: Deep sleep (Prajna)
- Silence after: Turiya, the transcendent fourth state

**Spread Across Asia**
Buddhist monks carried Om to Tibet (where it became the famous "Om Mani Padme Hum"), China, Japan, and Southeast Asia. Each culture added their own interpretations while preserving the core sound.

**Modern Recognition**
In 1857, Swami Vivekananda introduced Om to Western audiences at the Parliament of World Religions. Today, the symbol (ॐ) is recognized globally as representing spiritual practice.`,
        category: "Historical Context",
        order: 1,
      },
      {
        soundName: "Hu",
        title: "Sufi Origins and Cultural Journey",
        content: `The Hu sound's journey through mystical Islam:

**Pre-Islamic Roots**
Some scholars trace Hu to ancient Semitic languages where "Huwa" (هو) means "He" - a pronoun used to refer to God without limiting the divine to any image or form.

**Early Sufism (8th-9th Century)**
The practice of chanting Hu emerged in the earliest Sufi circles of Basra and Baghdad. Sufi masters like Al-Hallaj used the sound in ecstatic states of divine union.

**The Mevlevi Order (13th Century)**
Rumi's Mevlevi dervishes incorporated Hu into their famous whirling ceremony (Sema). As they spin, the breath becomes a continuous Hu, symbolizing the soul's return to God.

**Spread to Africa and Central Asia**
Through trade routes and spiritual teachers, Hu practice spread to West Africa, where it merged with local traditions, and to Central Asia, where it influenced Turkic spiritual practices.

**Contemporary Practice**
Today, Hu is chanted across Sufi orders worldwide and has been adopted by various new spiritual movements as a universal divine sound.`,
        category: "Historical Context",
        order: 2,
      },
      {
        soundName: "So Hum",
        title: "The Vedic Science of Breath",
        content: `Ancient Vedic seers (Rishis) developed sophisticated understanding of breath and sound:

**The Discovery**
Through deep meditation, Rishis noticed that breath itself makes a subtle sound: "So" on inhalation, "Hum" on exhalation. They calculated that we breathe approximately 21,600 times per day - meaning the So Hum mantra repeats naturally 21,600 times daily.

**Ajapa Japa - The Effortless Mantra**
So Hum is called "Ajapa Japa" (unrecited recitation) because it requires no effort - one simply becomes aware of what is already occurring. This makes it the most accessible meditation practice.

**Yogic Physiology**
In yogic anatomy, So Hum relates to the movement of prana (life force):
- SO draws prana from the base of the spine upward
- HUM releases stale energy downward and outward

**Connection to Hamsa**
Reversed, "So Hum" becomes "Hamsa" (हंस) - the mythical swan that can separate milk from water, symbolizing the soul's ability to discern the eternal from the temporary.

**Modern Applications**
Today, So Hum is used in clinical settings for stress reduction, with research showing significant decreases in anxiety and blood pressure among practitioners.`,
        category: "Historical Context",
        order: 3,
      },
      {
        soundName: "Nam-myoho-renge-kyo",
        title: "The Lotus Sutra's Journey",
        content: `The path of this profound Buddhist chant through history:

**Indian Origins (1st Century BCE)**
The Lotus Sutra (Saddharma Pundarika Sutra) was composed in Sanskrit, teaching that all beings possess Buddha nature and can attain enlightenment.

**Chinese Translation (406 CE)**
Kumarajiva's elegant Chinese translation became the definitive version, titled "Miào Fǎ Lián Huá Jīng" - capturing both meaning and spiritual essence.

**Nichiren's Revelation (1253 CE)**
Japanese monk Nichiren declared that the title itself contains the essence of all Buddhist teachings. On April 28, 1253, he chanted "Nam-myoho-renge-kyo" at sunrise, establishing a new practice.

**The Seven Characters**
Each character carries layers of meaning:
- Nam: Devotion, dedication
- Myoho: The Mystic Law (beyond comprehension)
- Renge: Lotus (simultaneous cause and effect)
- Kyo: Sound, teaching, sutra

**Global Spread (20th Century)**
Through the Soka Gakkai lay Buddhist movement, this chant has spread to 192 countries, making it one of the most widely practiced mantras today.`,
        category: "Historical Context",
        order: 4,
      },
      {
        soundName: "Shalom",
        title: "Shalom in Ancient Hebrew Culture",
        content: `The profound depth of the Hebrew concept of peace:

**Biblical Origins**
Shalom appears over 250 times in the Hebrew Bible, first in Genesis 15:15 when God promises Abraham he will "go to your fathers in peace."

**Root Meaning**
The root Sh-L-M (שלם) doesn't mean merely absence of conflict but:
- Completeness and wholeness
- Health and wellbeing  
- Prosperity and abundance
- Restoration and reconciliation

**Temple Connections**
King Solomon (Shlomo - שְׁלֹמֹה) bears a name derived from Shalom. His temple was built as a house of peace, where heaven and earth could meet in harmony.

**Kabbalistic Interpretation**
In Jewish mysticism, Shalom is one of the names of God, associated with the sefirah (emanation) of Yesod - the foundation that channels divine blessing into the world.

**Daily Practice**
Traditional Jews greet and part with "Shalom" - making peace both the opening and closing of every encounter. The full blessing "Shalom aleichem" (peace be upon you) has been set to music for centuries.

**Universal Appeal**
Today, Shalom transcends religious boundaries, recognized worldwide as a prayer for peace and human harmony.`,
        category: "Historical Context",
        order: 5,
      },
      {
        soundName: "Amen",
        title: "Amen Across Three Faiths",
        content: `The remarkable journey of humanity's most universal sacred word:

**Hebrew Origins (1400+ BCE)**
Amen (אָמֵן) derives from the Hebrew root AMN meaning "to be firm, sure, established." Moses used it to seal covenants, and the people responded "Amen" to affirm their commitment.

**Jewish Practice**
In synagogue worship, "Amen" serves as congregational affirmation. The Talmud teaches that saying "Amen" with full intention opens the gates of Paradise.

**Christian Adoption**
Jesus frequently used "Amen, amen" (truly, truly) to emphasize teachings. The word appears 78 times in the Gospels. In Revelation, Christ is called "The Amen, the faithful and true witness."

**Islamic Integration**
"Ameen" (آمين) concludes every recitation of Al-Fatiha in Muslim prayer. The Prophet Muhammad taught that angels say "Ameen" in heaven when believers say it on earth.

**Phonological Analysis**
The sound structure is remarkably satisfying:
- Opens with "A" - the first vowel, representing beginning
- Closes with "M" and "N" - nasal consonants that resonate in the skull
- Creates a complete vocal cycle: open → resonant closure

**Contemporary Usage**
Today, Amen closes prayers in churches, synagogues, and mosques - possibly making it the most frequently spoken sacred word in human history.`,
        category: "Historical Context",
        order: 6,
      },
      {
        soundName: "Om (Aum)",
        title: "Cross-Cultural Sound Parallels",
        content: `Remarkably similar sacred sounds appear across unconnected cultures:

**The Universal Hum**
Many traditions independently discovered that prolonged vowel sounds with nasal closures create profound meditative states:
- Sanskrit: Om (ॐ)
- Hebrew: Shalom (שָׁלוֹם)
- Latin: Amen (from Hebrew)
- Tibetan: Om Mani Padme Hum (ཨོཾ་མ་ཎི་པདྨེ་ཧཱུྃ)

**Australian Aboriginal**
The didgeridoo produces a continuous "drone" remarkably similar to Om, used in ceremony for over 40,000 years.

**Native American**
Many tribes use sustained humming in healing ceremonies, with sounds that acoustically resemble Om.

**African Traditions**
The Mbuti Pygmies of Central Africa have polyphonic chanting that includes sustained vowel-nasal combinations.

**Scientific Explanation**
Researchers suggest that the human vocal tract naturally produces these sounds in states of relaxation, and their calming effects on the nervous system led different cultures to independently discover their sacred potential.

**Implications for Reversed Sound**
When these cross-cultural sounds are reversed, they often reveal similar harmonic structures - suggesting a universal acoustic template for sacred sound that transcends cultural boundaries.`,
        category: "Modern Insights",
        order: 3,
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
          order: teaching.order ?? 0,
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
    const sound: SacredSound = { 
      ...insertSound, 
      id,
      imageUrl: insertSound.imageUrl ?? null,
      frequency: insertSound.frequency ?? null
    };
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
    const teaching: Teaching = { 
      ...insertTeaching, 
      id,
      soundId: insertTeaching.soundId ?? null,
      order: insertTeaching.order ?? 0
    };
    this.teachings.set(id, teaching);
    return teaching;
  }
}

export const storage = new MemStorage();
