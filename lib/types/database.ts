// Database type definitions matching the actual schema provided by the user

export interface Person {
  id: string; // uuid
  full_name: string;
  linkedin_url?: string;
  tags?: string[];
  created_at?: Date;
}

export interface Event {
  id: string; // uuid
  event_name: string;
  year: number;
  event_date?: Date;
  created_at?: Date;
}

export interface EventAttendance {
  id: string; // uuid
  person_id: string;
  event_id: string;
  company_at_event: string;
  role_at_event: string;
  sector_at_event?: string;
  source: string;
  source_date: Date;
  created_at?: Date;
}

export interface LatestPublicStatus {
  id: string; // uuid
  person_id: string;
  current_company: string;
  role_title: string;
  source_name: string;
  last_checked_date: Date;
  confidence?: string;
  created_at?: Date;
}

export interface RoleHistory {
  id: string; // uuid
  person_id: string;
  company: string;
  role: string;
  start_date?: Date;
  end_date?: Date;
  source: string;
  confidence?: string;
  notes?: string;
  role_relevance?: string;
  created_at?: Date;
}

// Query result types
export interface AttendeeResult {
  full_name: string;
  company_at_event?: string;
  role_at_event?: string;
  event_name?: string;
  event_year?: number;
  current_company?: string;
  role_title?: string;
}

export interface CountResult {
  count: number;
}

export interface AggregateResult {
  label: string;
  count: number;
}
