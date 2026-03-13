export interface User {
  id: string;
  name: string;
  city: string;
  rating: number;
}

export interface Ticket {
  id: string;
  uploader_id: string;
  uploader_name: string;
  movie_name: string;
  theatre: string;
  show_time: string;
  seats: number;
  seat_numbers: string;
  price: string;
  type: 'story' | 'post';
  city: string;
  image_url: string;
  status: 'AVAILABLE' | 'CLAIMED' | 'EXPIRED';
  created_at: string;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  ticket_id: string;
  content: string;
  type: 'text' | 'file' | 'location' | 'system';
  created_at: string;
}

export interface ChatSummary {
  ticket_id: string;
  movie_name: string;
  theatre: string;
  image_url: string;
  partner_name: string;
}
