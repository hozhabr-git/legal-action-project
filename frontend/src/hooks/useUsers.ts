import { useEffect, useState } from 'react';
import { api, UserListItem } from '../lib/api';

export function useUsers() {
  const [users, setUsers] = useState<UserListItem[]>([]);

  useEffect(() => {
    api.get<UserListItem[]>('/users')
      .then(setUsers)
      .catch(console.error);
  }, []);

  return users;
}
