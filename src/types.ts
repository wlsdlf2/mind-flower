export interface Memory {
  id: string;
  gift_id: string;
  image_url: string;
  caption: string;
  created_at: string;
}

export interface Letter {
  id: string;
  recipient: string;
  sender: string;
  message: string;
  gift_id: string;
  created_at: string;
}

export interface Gift {
  id: string;
  user_id?: string;
  title: string;
  short_message: string;
  cover_image: string;
  status: 'draft' | 'completed';
  created_at: string;
}
