import { collection, getDocs, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { MultiSelect } from 'react-native-element-dropdown';
import { Colors } from '../assets/images/CSS/Colors';
import { db } from '../config/firebaseConfig';

const UserDropdown = ({ roleFilter, value, onSelectionChange }) => {
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const q = query(
          collection(db, 'users'),
          where('role', '==', roleFilter),
        );
        const snap = await getDocs(q);

        const userList = snap.docs.map((doc) => ({
          label: doc.data().name,
          value: doc.id,
        }));

        setUsers(userList);
      } catch (error) {
        console.error('error fetching users:', error);
      }
    };
    fetchUsers();
  }, [roleFilter]);

  const handleChange = (items) => {
    setSelectedUsers(items);
    onSelectionChange?.(items);
  };

  return (
    <MultiSelect
      data={users}
      labelField='label'
      valueField='value'
      placeholder={`Select ${roleFilter}`}
      value={value}
      onChange={onSelectionChange}
      search
      searchPlaceholder='Search...'
      style={style.role}
      placeholderStyle={style.placeholder}
      selectedTextStyle={style.selectedText}
      itemTextStyle={style.itemText}
      selectedStyle={style.selectedChip}
    />
  );
};

export default UserDropdown;

const style = StyleSheet.create({
  role: {
    backgroundColor: Colors.Primary,
    borderRadius: 5,
    marginVertical: 2,
  },
  placeholder: {
    color: '#fff',
    padding: 5,
  },
  selectedText: {
    color: '#ffffff',
    fontSize: 16,
    padding: 5,
  },
  itemText: {
    color: '#333333',
  },
  selectedChip: {
    borderRadius: 12,
    backgroundColor: Colors.Primary,
  },
});
