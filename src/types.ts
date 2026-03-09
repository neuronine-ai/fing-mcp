// src/types.ts

export interface Device {
  mac: string;
  ip: string[];
  state: "UP" | "DOWN";
  name?: string;
  type?: string;
  make?: string;
  model?: string;
  contactId?: string;
  first_seen?: string;
  last_changed?: string;
}

export interface DevicesResult {
  networkId: string;
  devices: Device[];
}

export interface ContactInfo {
  contactId: string;
  displayName: string;
  contactType: string;
  pictureImageData?: string;
  pictureURL?: string;
}

export interface Contact {
  stateChangeTime: string;
  contactInfo: ContactInfo;
  currentState?: "ONLINE" | "OFFLINE";
  presenceDeviceDetails?: Record<string, unknown>;
}

export interface PeopleResult {
  networkId: string;
  lastChangeTime: string;
  people: Contact[];
}

export interface FingConfig {
  apiKey: string;
  baseUrl: string;
}
