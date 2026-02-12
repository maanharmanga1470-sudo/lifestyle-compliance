
export enum HabitCategory {
  MEDICATION = 'Medication',
  DIET = 'Diet',
  EXERCISE = 'Exercise',
  MONITORING = 'Monitoring'
}

export interface Habit {
  id: string;
  title: string;
  category: HabitCategory;
  completed: boolean;
  timeOfDay: string;
  icon: string;
}

export interface HealthMetric {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  color: string;
  feedback?: string;
}

export interface MedicalTest {
  id: string;
  name: string;
  description: string;
  dueDate: string;
  frequency: string;
  status: 'pending' | 'scheduled' | 'completed';
}

export interface GuideStep {
  title: string;
  description: string;
  image: string;
  action: string;
}

export interface InteractiveGuide {
  id: string;
  condition: string;
  title: string;
  steps: GuideStep[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface TranscriptionItem {
  role: 'user' | 'model';
  text: string;
}
