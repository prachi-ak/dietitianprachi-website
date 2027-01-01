// The original text of the website. Prachi can change all of it in the admin
// area; her versions are stored in Redis and take priority over these defaults.
// To add an editable field, add it here and in src/lib/contentSchema.ts.
//
// In long text, a blank line (\n\n) starts a new paragraph.

export const defaultContent = {
  hero: {
    label:   'Prachi Acharekar · HCPC Registered Dietitian',
    tagline: 'Evidence-Based Nutrition & Lifestyle Support for Lasting Health',
    intro:
      'Supporting individuals with metabolic health concerns, digestive health conditions, PCOS, menopause, weight management, cancer recovery and chronic health conditions through personalised nutrition and lifestyle strategies that fit real life.',
    highlights: [
      'HCPC Registered Dietitian',
      '14+ Years Clinical Experience',
      'Online Consultations Across the UK & Internationally (where appropriate)',
      'Face-to-Face Consultations in Selected London Locations',
    ],
  },

  about: {
    name:     'Prachi Acharekar',
    role:     'HCPC Registered Dietitian',
    summary:  '14+ Years Clinical Experience | Founder, The Integrative Dietitian',
    bio:
      "I am an HCPC Registered Dietitian with over 14 years of experience in clinical nutrition and integrative lifestyle medicine approaches, supporting individuals across a wide range of health conditions including metabolic health, gut health concerns, women's health, weight management, oncology (cancer) and chronic health conditions.\n\n" +
      'My approach combines evidence-based nutrition with practical lifestyle strategies, recognising that health is influenced by much more than food alone. Sleep, movement, stress, emotional wellbeing and daily habits all play an important role in achieving lasting health outcomes.\n\n' +
      'Through The Integrative Dietitian, my goal is to help individuals make sustainable changes that fit their lifestyle and support long-term wellbeing.',
    experienceHeading: 'Clinical Experience & Global Reach',
    experience:
      'Throughout my career, I have worked across clinical nutrition, oncology care, metabolic health and integrative healthcare settings.\n\n' +
      'In a previous senior clinical role, I managed a global caseload through remote consultations and lifestyle coaching, supporting individuals across the UK, US, Canada, Europe, UAE, Singapore and India.\n\n' +
      'I also led the oncology nutrition and lifestyle service, supporting individuals through cancer treatment, recovery and long-term wellbeing as part of a multidisciplinary approach.\n\n' +
      'Working with clients from diverse cultural backgrounds has strengthened my ability to provide personalised, practical and culturally relevant nutrition support that fits real life, rather than restrictive diets or one-size-fits-all plans.',
    whyChoose: [
      'HCPC Registered Dietitian',
      '14+ Years Clinical Experience',
      'Evidence-Based Nutrition Advice',
      'Integrative Lifestyle Approach',
      'Specialist Oncology Experience',
      'Personalised One-to-One Care',
      'South Asian Nutrition & Lifestyle Expertise',
      'Experience Supporting Clients Across the UK & Internationally',
    ],
  },

  approach: {
    heading: 'Your Lifestyle Is the Blueprint of Your Health',
    intro:
      'Many health concerns are influenced by more than nutrition alone. Sleep quality, exercise and movement, stress levels, emotional wellbeing and daily habits all play a significant role in how we feel and function. As The Integrative Dietitian, I take a whole-person approach, exploring how these factors interact to influence your health and wellbeing. Together, we identify the key drivers affecting your symptoms and develop personalised, sustainable strategies that support lasting change. Because lasting health is not built on food alone, but shaped by the way we live every day.',
    blueprintHeading: 'The Integrative Health Blueprint',
    blueprintIntro:
      'The Integrative Health Blueprint is the framework that guides the way I work with clients. It recognises that lasting health is influenced by multiple interconnected factors and not nutrition alone. By addressing these key areas together, we can create a personalised and sustainable approach that supports long-term wellbeing.',
    // Shown in this order with a matching icon, so there are always five
    pillars: [
      { title: 'Balanced Nutrition',           desc: 'Nourishing your body with evidence-based nutrition tailored to your health needs, lifestyle and goals.' },
      { title: 'Exercise & Movement',          desc: 'Building realistic and enjoyable movement habits that support strength, mobility, metabolic health and long-term vitality.' },
      { title: 'Restorative Sleep',            desc: 'Supporting quality sleep to improve energy, recovery, hormone balance and overall wellbeing.' },
      { title: 'Stress & Emotional Wellbeing', desc: 'Understanding how stress, emotions and daily pressures affect your health, and developing strategies to support resilience and balance.' },
      { title: 'Sustainable Behaviour Change', desc: 'Creating practical habits, building consistency and making meaningful lifestyle changes that support long-term success.' },
    ],
    closing:
      'When nutrition, exercise and movement, sleep and emotional wellbeing work together, supported by sustainable behaviour change, they create the foundation for better health, improved wellbeing and lasting results.',
  },

  conditions: {
    items: [
      { category: 'Metabolic Health', items: ['Diabetes & Prediabetes', 'Insulin Resistance', 'Cardiovascular Health', 'High Blood Pressure', 'Thyroid Dysfunction'] },
      { category: 'Digestive Health', items: ['IBS', 'Reflux (GERD)', 'Bloating', 'Constipation', 'Diarrhoea'] },
      { category: "Women's Health",   items: ['PCOS', 'Perimenopause', 'Menopause', 'Hormonal Health'] },
      { category: 'Weight Management',                    items: [] as string[] },
      { category: 'Cancer Nutrition & Lifestyle Support', items: [] as string[] },
      { category: 'Autoimmune & Inflammatory Conditions', items: [] as string[] },
      { category: 'Chronic Disease Management',           items: [] as string[] },
    ],
  },

  howItWorks: {
    steps: [
      { title: 'Choose Your Service',    desc: 'Select the programme that matches your current needs, from a free introductory call to a full initial consultation.' },
      { title: 'Select a Date and Time', desc: 'Pick a time that works for you. All consultations are available online via video call, or in-person at selected locations in London.' },
      { title: 'Secure Your Booking',    desc: 'Complete your details and, where applicable, pay securely via Stripe. You will receive a confirmation email as soon as your booking is complete.' },
    ],
  },

  services: {
    intro: 'Online Consultations Across the UK & Internationally (where appropriate). Face-to-Face Consultations in Selected London Locations.',
    'discovery-call': {
      name: 'Free Discovery Call',
      description:
        'A complimentary introductory call to understand your health goals and explore how we might work together. There is no commitment required.',
      features: [
        'Introduction to the Dietitian Prachi approach',
        'Discussion of your health goals',
        'Overview of available programmes',
        'Any questions answered',
      ],
    },
    'general-initial': {
      name: 'Initial Consultation',
      price: 120,
      description:
        'A comprehensive assessment of your medical history, diet, and lifestyle, resulting in a fully personalised nutrition and lifestyle plan.',
      features: [
        'Full medical and dietary history',
        'Assessment of symptoms and lifestyle factors',
        'Identification of key nutritional priorities and contributing factors',
        'Personalised nutrition and lifestyle plan',
        'Plan review call (10–15 minutes)',
        'One email check-in',
      ],
      conditions: [
        'Type 2 diabetes & insulin resistance (metabolic health)',
        'Cardiovascular health & high blood pressure',
        'Gut health concerns (IBS, GERD, other digestive symptoms)',
        'PCOS, thyroid dysfunction, perimenopause & menopause',
        'Weight management and related metabolic health concerns',
        'Autoimmune conditions',
      ],
    },
    'general-followup': {
      name: 'Follow-Up Consultation',
      price: 60,
      description:
        'A structured review to assess progress, refine your plan, and provide ongoing support for long-term results.',
      features: [
        'Review progress and symptoms',
        'Adjust nutrition and lifestyle plan based on outcomes',
        'Provide ongoing education and support',
        'Support behaviour change and long-term results',
      ],
    },
    'oncology-initial': {
      name: 'Initial Consultation',
      price: 150,
      description:
        'A specialist assessment providing evidence-based nutritional and lifestyle care for individuals undergoing cancer treatment, recovery, or survivorship.',
      features: [
        'Full clinical and treatment history review',
        'Symptom and nutritional risk assessment',
        'Personalised cancer nutrition and lifestyle plan',
        'Strategies for managing treatment side effects',
        'Plan review call (10–15 minutes)',
        'One email check-in',
      ],
    },
    'oncology-followup': {
      name: 'Follow-Up Consultation',
      price: 90,
      description:
        'Ongoing specialist support to monitor nutrition status, manage symptoms, and adjust your plan throughout treatment and recovery.',
      features: [
        'Monitor nutrition status during treatment or recovery',
        'Help manage ongoing symptoms and side effects',
        'Adjust nutrition and lifestyle strategies as needed',
        'Provide ongoing reassurance and clinical guidance',
        'Support quality of life and wellbeing',
      ],
    },
  },

  programme: {
    title:    'The Integrative Health Blueprint Programme',
    subtitle: 'A 3-Month Personalised Nutrition & Lifestyle Coaching Programme',
    intro:
      'For individuals seeking structured, personalised support and accountability to create meaningful, lasting improvements in their health and wellbeing.\n\n' +
      'If you have tried diets, nutrition plans, or wellness programmes before but struggled to create lasting change, this programme is designed differently.\n\n' +
      'The Integrative Health Blueprint Programme is my signature 3-month coaching programme that combines personalised, evidence-based nutrition with lifestyle strategies to help you improve your health in a sustainable and realistic way. Rather than focusing on food alone, we work across five interconnected pillars of health to create the foundation for better energy, improved metabolic health, digestive wellbeing, weight management, hormone balance, resilience, and long-term health outcomes.',
    included: [
      'Comprehensive health, nutrition and lifestyle assessment',
      'Review and interpretation of existing laboratory results',
      'Personalised nutrition and lifestyle plan tailored to your health goals',
      'Weekly coaching and accountability check-ins',
      'Ongoing support between sessions via WhatsApp',
      'Continuous plan refinement based on your progress',
    ],
    pillars: [
      'Personalised, Evidence-Based Nutrition',
      'Exercise & Movement',
      'Restorative Sleep',
      'Stress & Emotional Wellbeing',
      'Sustainable Behaviour Change',
    ],
    idealFor: [
      'Want a personalised and evidence-based approach to improving their health',
      "Are looking for support with metabolic health, gut health, women's health, weight management, cancer care, or recovery",
      'Feel overwhelmed by conflicting health information',
      'Are looking for expert guidance, accountability, and ongoing support',
      'Are ready to make meaningful and sustainable lifestyle changes',
    ],
    nextSteps:
      'The first step is a complimentary 15-minute Discovery Call. This allows us to discuss your health goals, current challenges, and whether the programme is the right fit for your needs.\n\n' +
      'To learn more about the Integrative Health Blueprint Programme and how it may support your health journey, book a complimentary Discovery Call. Prefer to ask a question first? Feel free to get in touch.',
  },

  testimonials: {
    items: [
      {
        quote:
          "Prachi's approach was supportive, knowledgeable, and highly personalised. She took the time to listen carefully and provided practical, realistic strategies tailored to my needs. Her guidance around nutrition, lifestyle, and long-term health felt both evidence-based and holistic. Since working with her, I have seen significant improvements in my health, including improvements in blood sugar levels, blood pressure and overall wellbeing.",
        client: 'Metabolic health client',
      },
      {
        quote:
          "After many years of struggling with painful menstrual symptoms, I felt genuinely supported through Prachi's personalised and holistic approach. Her guidance around nutrition, lifestyle, and wellbeing helped me feel more in control of my health and significantly improved my quality of life.",
        client: 'Hormonal health client',
      },
      {
        quote:
          "Prachi's guidance helped me make sustainable lifestyle and nutrition changes that significantly improved my overall health and wellbeing. Following years of struggling with multiple health concerns, including acid reflux, migraines, joint pain, poor sleep, and weight gain, I began to feel more energetic, healthier, and more confident in managing my health naturally. Her supportive and personalised approach helped me better understand my body and build long-term habits that felt realistic and achievable.",
        client: 'Gut & overall health client',
      },
      {
        quote:
          'Following a cancer diagnosis, I was looking for guidance and support to help me navigate treatment and recovery. Prachi provided compassionate, personalised nutrition and lifestyle support throughout my chemotherapy and radiotherapy journey. Her practical guidance helped me feel more supported, confident, and better able to manage my wellbeing during a very challenging time.',
        client: 'Oncology client',
      },
    ],
  },

  faqs: {
    items: [
      {
        question: 'What is the difference between a dietitian and a nutritionist?',
        answer:
          'Dietitians and nutritionists both work within the field of nutrition. However, Dietitian is a protected professional title in the UK and can only be used by individuals registered with the Health & Care Professions Council (HCPC). This ensures that registered dietitians meet recognised standards of education, training, and professional practice.',
      },
      {
        question: 'Do you offer online consultations?',
        answer:
          'Yes. Online consultations are available via secure video call for clients in the UK and internationally (where appropriate). In-person consultations are also available at selected locations in London.',
      },
      {
        question: 'How do I know which service is right for me?',
        answer:
          'If you are new to working with a dietitian or unsure where to start, the Free Discovery Call is the best first step. This is a short, no-obligation conversation to discuss your goals and help determine the most appropriate support for you. If you are ready to begin nutrition and lifestyle support, the Initial Consultation is your first full consultation, where we take a detailed look at your health, diet, lifestyle and goals and create a personalised plan. Follow-up consultations are for existing clients and are used to review progress, refine your plan, and provide ongoing support.',
      },
      {
        question: 'What happens after I book my appointment?',
        answer:
          'Your appointment is confirmed as soon as your booking is complete. For paid consultations, payment is taken at the time of booking. You will then receive a confirmation email with your appointment details and a secure video consultation link.',
      },
      {
        question: 'Do you work with specific medical conditions?',
        answer:
          'Yes. Prachi is an HCPC-registered dietitian with clinical experience in a range of healthcare settings. Her approach is centred on providing individualised, evidence-based nutrition and lifestyle support tailored to your medical history, lifestyle and personal goals. She works with a wide range of conditions, including digestive health, weight management, hormonal health, diabetes, oncology and general wellbeing. If you are unsure whether your condition is suitable, the Free Discovery Call is the best way to discuss your needs and determine the most appropriate support for you.',
      },
      {
        question: 'How should I prepare for my first appointment?',
        answer:
          'It can be helpful to keep a brief record of what you eat and drink for 2–3 days before your consultation. If you have any recent blood test results or relevant medical information from your GP, you are welcome to share these as well. Most importantly, come prepared with your questions and an open mind so we can make the most of your session.',
      },
      {
        question: 'What is the cancellation policy?',
        answer:
          'Cancellations made more than 48 hours before your appointment are eligible for a full refund. Cancellations made within 48 hours of the appointment are non-refundable. However, you may reschedule your appointment with sufficient notice, subject to availability. If you need to make any changes, please contact Prachi directly at the earliest.',
      },
      {
        question: 'Are your services covered by health insurance?',
        answer:
          'Some private health insurance providers in the UK may cover dietitian consultations, depending on your policy. We recommend checking directly with your insurer before booking to confirm your level of cover. Prachi is an HCPC-registered dietitian, which is typically a requirement for insurance reimbursement.',
      },
    ],
  },

  contact: {
    intro:
      'For any questions not covered in the FAQ, or to discuss a corporate nutrition programme, please reach out directly. Prachi aims to respond within one business day.',
    email:           'prachi@dietitianprachi.com',
    linkedinUrl:     'https://www.linkedin.com/in/prachi-acharekar-97a45133/',
    linkedinName:    'Prachi Acharekar',
    instagramUrl:    'https://www.instagram.com/prachi.acharekar?igsh=czdjYTdkM3Qyb2R2',
    instagramHandle: '@prachi.acharekar',
    footerText:
      'Evidence-based, personalised nutrition and lifestyle care by Prachi Acharekar, HCPC Registered Dietitian.',
    footerMemberships: 'HCPC Registered Dietitian • BDA Full Member',
  },
};

export type SiteContent = typeof defaultContent;
export type SectionKey  = keyof SiteContent;

export interface Post {
  slug:    string; // web address; fixed once the post is created
  title:   string;
  excerpt: string;
  content: string; // sanitised HTML
  date:    string; // yyyy-MM-dd
  status:  'draft' | 'published';
}

// Blog posts that exist before any are added in the admin area
export const defaultPosts: Post[] = [
  {
    slug:   'four-pillars-of-health',
    title:  'The 4 Pillars of Health: Why Nutrition Alone Is Not Enough',
    date:   '2026-05-30',
    status: 'published',
    excerpt:
      'While food plays a vital role in wellbeing, health is rarely shaped by nutrition alone. Sleep, movement, stress, and emotional wellbeing all interact to influence energy, hormones, immunity, and long-term disease risk.',
    content: `
<p>When people think about improving their health, nutrition is often the first focus. While food plays a vital role in wellbeing, health is rarely shaped by nutrition alone. Sleep, movement, stress, emotional wellbeing, and daily lifestyle habits all interact to influence energy levels, hormonal balance, metabolic health, immunity, and long-term disease risk.</p>

<p>Your lifestyle is the blueprint of your health. Sustainable wellbeing is built through the consistent interaction of several key lifestyle factors that support both physical and emotional health over time.</p>

<p>As a dietitian working across metabolic health, gut health, women's health, oncology support, and chronic disease management, I often see how addressing lifestyle as a whole creates more meaningful and lasting improvements than focusing on food in isolation. These are what I consider the four foundational pillars of health.</p>

<h2>1. Nutrition: Supporting Health Beyond Calories</h2>
<p>Nutrition is not simply about restriction, calorie counting, or following trends. Food provides the body with the nutrients required to support healthy cellular function, energy production, hormone regulation, gut health, immune function, metabolic balance, and recovery.</p>
<p>In many ways, food acts as information for our cells. Nourishing, balanced food supports healthy cellular function, while a poor-quality diet can negatively influence how the body functions over time.</p>
<p>A personalised approach to nutrition is essential because no single diet works for everyone. Medical history, lifestyle, stress levels, sleep, movement, cultural food preferences, and individual health conditions all influence nutritional needs. Rather than striving for perfection, sustainable nutrition is about building realistic habits that support long-term health and fit into everyday life.</p>

<h2>2. Movement &amp; Exercise: Supporting Physical and Metabolic Health</h2>
<p>Movement plays a vital role in both physical and mental wellbeing. Regular activity supports cardiovascular health, insulin sensitivity, muscle strength, digestion, mobility, stress regulation, energy levels, and healthy circulation, all of which contribute to overall health and wellbeing.</p>
<p>Importantly, movement does not always need to mean intense exercise. Walking, resistance training, stretching, mobility work, and consistent daily activity can all positively influence health outcomes. The goal is not punishment or simply "burning calories," but creating a sustainable relationship with movement that supports long-term wellbeing.</p>

<h2>3. Sleep: The Often Overlooked Pillar of Health</h2>
<p>Sleep is one of the most underestimated factors influencing health. Poor sleep can negatively affect appetite regulation, blood sugar balance, energy levels, mood, recovery, hormonal health, immunity, and stress resilience.</p>
<p>During sleep, the body carries out essential repair and restoration processes that support both physical and mental wellbeing. In clinical practice, I often see how disrupted sleep patterns contribute to cravings, emotional eating, fatigue, and metabolic health challenges. Improving sleep quality and establishing healthier routines can have a significant impact on overall wellbeing and daily functioning.</p>

<h2>4. Stress &amp; Emotional Wellbeing: Understanding the Mind-Body Connection</h2>
<p>Chronic stress affects far more than mental health alone. When the body remains in a prolonged fight-or-flight state, it prioritises short-term survival over long-term restoration and recovery. Over time, this can influence digestion, hormonal balance, inflammation, immunity, appetite, sleep, blood sugar regulation, and overall quality of life.</p>
<p>Many lifestyle habits are closely linked to emotional wellbeing, stress patterns, routines, and coping mechanisms. This is why sustainable health changes often require more than meal plans alone. Creating awareness around stress management, emotional health, boundaries, recovery, relaxation, and self-care can play an important role in supporting long-term lifestyle change.</p>

<h2>Health Is Built Through Consistency, Not Perfection</h2>
<p>There is no "perfect" lifestyle. Sustainable health is built through small, realistic, and consistent habits over time. Nutrition matters deeply, but food does not work in isolation. Movement, sleep, stress management, emotional wellbeing, and daily routines all interact together to influence health outcomes.</p>
<p>A personalised and holistic approach allows individuals to better understand the underlying factors contributing to their health, rather than simply managing symptoms alone. Because ultimately, your lifestyle is the blueprint of your health.</p>
    `.trim(),
  },
];
