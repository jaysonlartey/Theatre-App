import * as model from '../models/userModelMongoDb';
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { defineConfig } from "vitest/config";
import bcrypt from "bcryptjs";
let mongod : MongoMemoryServer;

const db : string = "user_db_test";
 

defineConfig({
    test: {
      testTimeout: 5000,
    },
  });


/* Data to be used to generate random users for testing */ 
// Note: Month is zero-based
const userData: model.User[] = [
    {id: 100289,firstName: "Lina", lastName:"Farah", username:"linaf99",  phoneNumber: "5141234567", password:"HejjloK26!?", email: "linaf99@gmail.com", role: "admin" },
    {id: 100288 ,firstName: "Tariq", lastName:"Mansour", username:"tariqm88",  phoneNumber: "4387654321", password:"HejjloK26!?", email: "tariqm88@gmail.com", role: "user" },
    {id: 100279, firstName: "Yara", lastName:"Hassan", username:"yarah11",  phoneNumber: "4509876543", password:"HejjloK26!?", email: "yarah11@gmail.com", role: "ticket_person" },
    {id: 100278, firstName: "Nour", lastName:"Sabbagh", username:"nour_s",  phoneNumber: "6132461357", password:"HejjloK26!?", email: "nour_s@gmail.com",   role: "user" },
    {id: 100287, firstName: "Rami", lastName:"Zein", username:"ramizein",  phoneNumber: "8197531597", password:"HejjloK26!?", email: "ramizein@gmail.com", role: "admin" },
    {id: 100286, firstName: "Dina", lastName:"Shami", username:"dinash",  phoneNumber: "4381122334", password:"HejjloK26!?", email: "dinash@gmail.com",     role: "user" },
    {id: 100285, firstName: "Kareem", lastName:"Abboud", username:"kareem23",  phoneNumber: "5143344556", password:"HejjloK26!?", email: "kareem23@gmail.com", role: "ticket_person" },
    {id: 100284, firstName: "Salma", lastName:"Tawil", username:"salmatw",  phoneNumber: "6471237890", password:"HejjloK26!?", email: "salmatw@gmail.com", role: "user" },
    {id: 100283, firstName: "Jad", lastName:"Khalil", username:"jadkhalil",  phoneNumber: "4389988776", password:"HejjloK26!?", email: "jadkhalil@gmail.com", role: "admin" },
    {id: 100282, firstName: "Leen", lastName:"Hamdan", username:"leenhd",  phoneNumber: "6135647382", password:"HejjloK26!?", email: "leenhd@gmail.com", role: "user" },
    {id: 100281, firstName: "Zain", lastName:"Nassar", username:"zainn",  phoneNumber: "5146781234", password:"HejjloK26!?", email: "zainn@gmail.com", role: "ticket_person" },
];

//Since a pokemon can only be added to the DB once, we have to splice from the array.
const generateUserData = () => userData.splice(Math.floor((Math.random() * userData.length)), 1)[0];
beforeAll(async () => {
    // This will create a new instance of "MongoMemoryServer" and automatically start it
    mongod = await MongoMemoryServer.create();
    console.log("Mock Database started");
  });
  
  afterAll(async () => {  
    await mongod.stop(); // Stop the MongoMemoryServer
    console.log("Mock Database stopped");
  });
  
// This should run before each test case
beforeEach(async() =>{
    try
    {
        const url: string = mongod.getUri();
        // Initializes the database with the dbName
        await model.initialize(db, true, url);
    }
    catch(err: unknown) //unknown for safe error handling
    {
        if(err instanceof Error)
        {
            console.log(err.message);
        }
        else
        {
            console.log("An unknown error occurred.");
        }

    }
});

// CRUD - C create
test("Adding a user to the database", async () => {
    // This generates some user data to add it to the db later on
    const newUser: model.User = generateUserData();

    // Adding the user to the db through the addUser function in userModelMongoDb
    await model.addUser(newUser.firstName, newUser.lastName, newUser.username, 
        newUser.phoneNumber, newUser.password, newUser.email, newUser.role || "user");
    // Retrieving all users from the database
    const cursor = await model.getCollection().find();
    const result = await cursor.toArray();

    // Testing:
    // Expect the result to be an array
    expect(Array.isArray(result)).toBe(true);

    // one user is supposed to be added
    expect(result.length).toBe(1);

    expect(result[0].firstName.toLowerCase() == newUser.firstName.toLowerCase()).toBe(true);
    expect(result[0].lastName.toLowerCase() == newUser.lastName.toLowerCase()).toBe(true);
    expect(result[0].username.toLowerCase() == newUser.username.toLowerCase()).toBe(true);
    expect(result[0].phoneNumber).toEqual(newUser. phoneNumber); // For Date objects
    const isMatch = await bcrypt.compare(newUser.password, result[0].password);
    expect(isMatch).toBe(true);
    expect(result[0].email.toLowerCase() == newUser.email.toLowerCase()).toBe(true);
    
});

test("Adding a user to the database as a FAILURE", async () => {
    // Testing:
    await expect(model.addUser("jo", "name", "validusername", "5147778909", "invalid", "jo@gmail.com", "user")).rejects.toThrow(
        "Unexpected error.. Error: Error: Invalid Password.. The password must be at least 8 characters long.."
    );
            
    // Retrieving all users from the database
    const cursor = await model.getCollection().find();
    const result = await cursor.toArray();

    expect(Array.isArray(result)).toBe(true);

    // 0 user added
    expect(result.length).toBe(0);

});


// CRUD - R1 read
test("getSingleUserDetails: find the user with the given valid username : Success", async () => {
    // This generates some user data to add it to the db later on
    const newUser: model.User = generateUserData();

    // Adding the user to the db through the addUser function in userModelMongoDb
    await model.addUser(newUser.firstName, newUser.lastName, newUser.username, 
        newUser.phoneNumber, newUser.password, newUser.email, newUser.role || "user");

    // Get the user details using the method
    const result = await model.getSingleUserDetails(newUser.email);

    // Ensure the result is not null before running assertions
    if (!result) {
        throw new Error("Expected user not found in database");
    }

    // Testing:
    expect(result.firstName).toBe(newUser.firstName);
    expect(result.lastName).toBe(newUser.lastName);
    expect(result.username).toBe(newUser.username);
    expect(result. phoneNumber).toEqual(newUser. phoneNumber);
    const isMatch = await bcrypt.compare(newUser.password, result.password);
    expect(isMatch).toBe(true);
    expect(result.email).toBe(newUser.email);
    expect(result.role).toEqual(newUser.role);
});

test("getSingleUserDetails: find the user with the given valid username : Failure", async () => {
    // Random invalid username
    const invalidUsername = "DFGH";

    // This generates some user data to add it to the db later on
    const newUser: model.User = generateUserData();

    // Adding the user to the db through the addUser function in userModelMongoDb
    await model.addUser(newUser.firstName, newUser.lastName, newUser.username, 
        newUser. phoneNumber, newUser.password, newUser.email, newUser.role || "user");
    
        // Testing
    await expect(model.getSingleUserDetails(invalidUsername)).rejects.toThrow(
            "Find result was null"
        );
});






// CRUD - R2 read
test("getAllUserInformation: fetching all user information : Success", async () => {
    // Generate 2 users
    const user1: model.User = generateUserData();
    const user2: model.User = generateUserData();

    // Adding them to the collection
    await model.addUser(user1.firstName, user1.lastName, user1.username, 
        user1. phoneNumber, user1.password, user1.email,    user1.role || "user");
        await model.addUser(user2.firstName, user2.lastName, user2.username, 
        user2. phoneNumber, user2.password, user2.email, user2.role || "user");
    

    // Fetching all of the users in the database
    const allUsers: model.User[] = await model.getAllUserInformation();

    // Testing:
    // 2 users expected in the database
    expect(allUsers.length).toBe(2);

    // Check if both the users are in the database
    expect(allUsers[0] = user1);
    expect(allUsers[1] = user2);

});

test("getAllUserInformation: fetching all user information : Failure", async () => {

    await model.dropCollection();

    // Fetching all of the users in the database when there are none
    await expect(model.getAllUserInformation()).rejects.toThrow(
        "Collection has not been defined..."
        //"There are no users in the collection"
    );
});

// CRUD - U update
test("replaceUser: should update the user's information : Success", async () => {
    // Generate a user to add to the database
    const newUser = generateUserData();
    await model.addUser(newUser.firstName, newUser.lastName, newUser.username, 
        newUser.phoneNumber, newUser.password, newUser.email, newUser.role || "user");
    // New infos to replace the existing user's details
    const newFirstName :string = "updateName";
    const newLastName:string = "updateLastName";
    const newUsername:string = "update123";
    const newPhoneNumber: string = "5146667777";
    const newPass:string = "newPAss123&&";
    const newEmail:string = "update@gmail.com";
    const newRole = "admin";

    // Replace existing user with new user
    const result = await model.replaceUser
    (   newUser.username,newFirstName,newLastName,
        newUsername, newPhoneNumber, newPass, newEmail, newRole
    );  // Returns boolean

    // Testing:
    expect(result).toBe(true);
    
    // Fetching all of the users in the database
    const allUsers: model.User[] = await model.getAllUserInformation();

    expect(allUsers.length).toBe(1);

    expect(allUsers[0].firstName == newFirstName);
    expect(allUsers[0].lastName == newLastName);
    expect(allUsers[0].username == newUsername);
    expect(allUsers[0].password).toBe(newPass);
    expect(allUsers[0].email).toBe(newEmail);    
    expect(allUsers[0].role).toEqual(newRole);



});

test("replaceUser: should update the user's information : Failure", async () => {
    // New infos to replace the existing user's details
    const newFirstName :string = "updateName";
    const newLastName:string = "updateLastName";
    const newUsername:string = "update123";
    const newPhoneNumber: string = "5146667777";
    const newPass:string = "newPAss123&&";
    const newEmail:string = "update@gmail.com";
    const newRole = "admin";

    //Testing:
    await expect(model.replaceUser("randomName",newFirstName,newLastName,
        newUsername, newPhoneNumber, newPass, newEmail, newRole)).rejects.toThrow
        (
            "User not found"
        );
    const infoList: model.User[] = await model.getAllUserInformation();
    expect(infoList.length).toBe(0);

});


// CRUD - D delete
test("deleteUser: delete a user through username : Success", async () => {
    // Generate a random user
    const newUser = generateUserData();
    await model.addUser(newUser.firstName, newUser.lastName, newUser.username, 
        newUser.phoneNumber, newUser.password, newUser.email, newUser.role || "user");
    // Delete the user
    const result: Boolean = await model.deleteUser(newUser.username);
    
    // Testing:
    // the result should contain a boolean value indicating whether the deletion was successful 
    expect(result).toBe(true);

    // Fetching all of the users in the database
    const allUsers: model.User[] = await model.getAllUserInformation();
    
    // The user should not be in the database anymore
    expect(allUsers.length).toBe(0);

});

test("deleteUser: delete a user through username : Failure", async () => {

    // Try to delete a user with a non existing username
    await expect(model.deleteUser("randomName")).rejects.toThrow
    (
        "The user with the username: randomName was not found, therefore we cannot delete it..." 
    );
    

});




