/**
 * Represents a user in the system.
 */
export interface User {
    // The user's first name
    firstName: string;
    // The user's last name
    lastName: string;
    // The unique username used for identification and login 
    username: string;
    // The user's phone number 
    phoneNumber: string;
    // The user's password (should be stored securely in a real app) 
    password: string;
    // The user's email address 
    email: string;
}
  