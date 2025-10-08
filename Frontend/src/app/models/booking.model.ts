import { Room } from './room.model';
import { User } from './user.model';

export interface Booking {
  id: number;
  room: Room;
  user: User;
  startTime: string;
  endTime: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}
