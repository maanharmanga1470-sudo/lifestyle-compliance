
import { HabitCategory, Habit, HealthMetric, InteractiveGuide, MedicalTest } from './types';

export const INITIAL_HABITS: Habit[] = [
  { id: '1', title: 'Insulin / Morning Meds', category: HabitCategory.MEDICATION, completed: false, timeOfDay: '08:00', icon: '💉' },
  { id: '2', title: 'The "Spike-Blocker" Walk', category: HabitCategory.EXERCISE, completed: false, timeOfDay: '08:30', icon: '🚶‍♂️' },
  { id: '3', title: 'Sugar Level Check', category: HabitCategory.MONITORING, completed: true, timeOfDay: '09:00', icon: '🩸' },
  { id: '4', title: 'Low-Carb Fiber Meal', category: HabitCategory.DIET, completed: false, timeOfDay: '13:00', icon: '🥗' },
];

export const INITIAL_METRICS: HealthMetric[] = [
  { 
    label: 'Energy', 
    value: 7, 
    unit: '/10', 
    min: 1, 
    max: 10, 
    color: 'bg-yellow-400', 
    feedback: "Vibrant energy! You're in the green zone." 
  },
  { 
    label: 'Feet Comfort', 
    value: 8, 
    unit: '/10', 
    min: 1, 
    max: 10, 
    color: 'bg-blue-400',
    feedback: "Normal sensation. No tingling reported."
  },
  { 
    label: 'Sugar Level', 
    value: 110, 
    unit: ' mg/dL', 
    min: 40, 
    max: 400, 
    color: 'bg-red-400',
    feedback: "Stable range. Keep monitoring."
  },
];

export const INITIAL_TESTS: MedicalTest[] = [
  { 
    id: 't1', 
    name: 'HbA1c Blood Check', 
    description: 'The "Truth Meter" for your last 3 months. Essential for protecting your eyes and kidneys.', 
    dueDate: 'In 12 Days', 
    frequency: 'Every 3 months',
    status: 'pending'
  },
  { 
    id: 't2', 
    name: 'Retinal Eye Scan', 
    description: 'Quick check to prevent blurry vision and long-term damage.', 
    dueDate: 'Next Month', 
    frequency: 'Yearly',
    status: 'pending'
  },
  { 
    id: 't3', 
    name: 'Kidney Function (eGFR)', 
    description: 'Checks how well your kidneys are filtering. Crucial for long-term health.', 
    dueDate: 'In 2 Months', 
    frequency: 'Bi-annually',
    status: 'pending'
  },
  { 
    id: 't4', 
    name: 'Neuropathy Screening', 
    description: 'A physical test of nerve sensitivity in your feet to prevent ulcers.', 
    dueDate: 'In 15 Days', 
    frequency: 'Yearly',
    status: 'pending'
  }
];

export const INTERACTIVE_GUIDES: InteractiveGuide[] = [
  {
    id: 'g1',
    condition: 'Emergency',
    title: 'Stopping a Sugar Spike',
    steps: [
      {
        title: 'Immediate 16oz Water',
        description: 'Water acts like a "coolant" to help your kidneys flush out sugar. Gulp it down now!',
        image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&q=80&w=800',
        action: 'Water finished'
      },
      {
        title: 'The "Spike-Stopper" Walk',
        description: 'Walk for just 10 minutes. Your muscles will "eat" the extra sugar in your blood.',
        image: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&q=80&w=800',
        action: 'Starting now'
      },
      {
        title: 'Wait 30 Mins & Retest',
        description: 'Relax. Check again in 30 minutes. If it stays above 250, call your doctor.',
        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=800',
        action: 'Understood'
      }
    ]
  },
  {
    id: 'g2',
    condition: 'Neuropathy',
    title: 'Daily Foot Protection',
    steps: [
      {
        title: 'The Mirror Inspection',
        description: 'Since you might not "feel" a cut, use a mirror to see the bottom of each foot.',
        image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=800',
        action: 'Inspection Done'
      },
      {
        title: 'Moisturize (No Toes!)',
        description: 'Dry skin cracks easily. Cream the heel and top, but keep between toes dry.',
        image: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=800',
        action: 'Skin is Soft'
      }
    ]
  },
  {
    id: 'g3',
    condition: 'Meal Freedom',
    title: 'The "Smart Swap" System',
    steps: [
      {
        title: 'Swap White for Brown',
        description: 'Trade white rice for cauliflower rice or whole grains to avoid the 3 PM energy crash.',
        image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=800',
        action: 'Swap Choice Made'
      },
      {
        title: 'Swap Soda for Zest',
        description: 'Swap juice/soda for sparkling water with real lemon. Pure refreshment, zero spike.',
        image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=800',
        action: 'Drink Swapped'
      }
    ]
  }
];

export const APP_THEME = {
  primary: '#0d9488', 
  secondary: '#0f172a', 
  accent: '#f59e0b',
};
