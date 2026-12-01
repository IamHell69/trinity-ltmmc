export interface TedxSpeaker {
  id: string;
  name: string;
  designation: string;
  talkTitle: string;
  imageUrl: string;
}

export interface TedxSectionMeta {
  id: string;
  num: string;
  label: string;
}

export interface TedxConfig {
  eventName: string;
  hostInstitution: string;
  editionNumber: string;
  editionTitle: string;
  themeStatus: string;
  dateStatus: string;
  venue: string;
  registrationStatus: string;
  speakersAnnounced: boolean;
  speakers: TedxSpeaker[];
  sections: TedxSectionMeta[];
}

export const TEDX_CONFIG: TedxConfig = {
  eventName: 'TEDxLTMMC',
  hostInstitution: 'Lokmanya Tilak Municipal Medical College, Sion',
  editionNumber: '01',
  editionTitle: 'The First X',
  themeStatus: 'Theme To Be Announced',
  dateStatus: 'Date To Be Announced',
  venue: 'LTMMC Auditorium, Sion, Mumbai',
  registrationStatus: 'REGISTRATION OPENING SOON',
  // Set speakersAnnounced = true and populate speakers[] once lineup is confirmed
  speakersAnnounced: false,
  speakers: [],
  sections: [
    { id: 'tedx-arrival', num: '01', label: 'The Arrival' },
    { id: 'tedx-idea', num: '02', label: 'The Idea' },
    { id: 'tedx-edition', num: '03', label: 'Edition 01' },
    { id: 'tedx-voices', num: '04', label: 'The Voices' },
    { id: 'tedx-stage', num: '05', label: 'The Stage' },
  ],
};
