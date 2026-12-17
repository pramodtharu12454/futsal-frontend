export type Format = '5v5' | '7v7';

export type Role = 'user' | 'admin';

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  position?: string;
  location?: string;
  bio?: string;
  role: Role;
  createdAt?: string;
};

export type Pitch = {
  _id: string;
  name: string;
  format: Format;
  pricePerSlot: number;
  turfType: string;
  description: string;
  lightingNotes: string;
  rules: string;
  isActive?: boolean;
};

export type Slot = {
  _id: string;
  pitchId: string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
  status: 'available' | 'booked' | 'blocked';
  blockReason?: string;
  pitch: Pick<
    Pitch,
    '_id' | 'name' | 'format' | 'turfType' | 'description' | 'lightingNotes' | 'rules'
  >;
};

export type Booking = {
  id: string;
  slotId: string;
  date: string;
  startTime: string;
  endTime: string;
  pitchName: string;
  pitchFormat: Format;
  turfType: string;
  teamName: string;
  contactPhone: string;
  playerName: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  totalAmount: number;
  createdAt: string;
  user: { id: string; name: string; email: string; phone: string } | null;
  canCancel: boolean;
  hoursUntilStart: number;
};

export type Tournament = {
  id: string;
  title: string;
  format: Format;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'live' | 'completed';
  description: string;
  venue: string;
  teams: string[];
  standings: Array<{
    team: string;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    points: number;
  }>;
  fixtures: Match[];
  teamsCount: number;
  createdAt?: string;
};

export type Match = {
  id: string;
  tournamentId: string | null;
  tournamentTitle: string;
  title: string;
  format: Format;
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  status: 'scheduled' | 'live' | 'finished';
  periodOrMinute: string;
  pitchName: string;
  scheduledDate: string;
  scheduledTime: string;
  updatedAt: string;
};

export type Review = {
  _id?: string;
  id?: string;
  name: string;
  rating: number;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
};

export type BlogPost = {
  _id?: string;
  id?: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  imageUrl?: string;
  authorName?: string;
  createdAt: string;
};

export type GalleryPhoto = {
  _id?: string;
  id?: string;
  title: string;
  category: string;
  imageUrl: string;
  createdAt: string;
};

export type ApiValidationDetail = { field: string; message: string };
