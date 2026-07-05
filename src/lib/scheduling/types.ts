export type SchedulingBusySlot = {
  startTime: Date;
  endTime: Date;
};

export type SchedulingParticipant = {
  id: string;
  name: string;
  busySlots: SchedulingBusySlot[];
};

export type SchedulingInput = {
  startDate: Date;
  endDate: Date;
  dayStart: string;
  dayEnd: string;
  participants: SchedulingParticipant[];
};

export type MeetingSuggestion = {
  date: string;
  start: Date;
  end: Date;
  durationMinutes: number;
  availableCount: number;
  totalParticipants: number;
  availableParticipantIds: string[];
  busyParticipantIds: string[];
};

export type ParticipantAvailability = {
  id: string;
  name: string;
  busyMinutes: number;
  freeMinutes: number;
};

export type SchedulingResult = {
  totalParticipants: number;
  totalWindowMinutes: number;
  bestAvailableCount: number;
  suggestions: MeetingSuggestion[];
  participantAvailability: ParticipantAvailability[];
};
