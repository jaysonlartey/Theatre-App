# frontend

========================================================================================================
Theatre Ticketing Website - User Instructions
-This guide explains how to use the Theatre Ticketing Website interface to search, view, add, edit, and delete shows.
========================================================================================================

1. Search for a Show
   -On the homepage, locate the search section.
   -Enter the exact(or part) name of the show into the input field.
   -Click the search icon button or click enter.
   -If the show exists and is not marked as hidden, it will be displayed in a blue info card.
   -The show card will contain the title, description, cast, director, location, start and end dates, and related media.
   -Action buttons will also be shown: "Buy Tickets", "Edit", and "Delete" if you are an admin, if not just "Buy Tickets".

2. Add a Show (Admin)
   -Scroll down to find the "Add Show" button and click it.
   -A popup window will open with a form to fill out the new show's information.
   -Enter the following fields:
   Name,
   Description,
   Start Date and End Date,
   Cast (as a comma-separated list),
   Director Name,
   Location,
   Media URL:
   -Optionally check the "Hidden" checkbox if the show should not appear to regular users.
   -Click the "Add" button to submit the show.
   -A success message will appear confirming the show was added.

3. Edit a Show (for Admin)
   -First, search for the show using the method in section 1.
   -Click the "Edit" button shown on the show card.
   -A popup form will appear with prepopulated fields to modify.
   -You must fill in all fields, even if the values are not changing.
   -Click the "Edit" button in the popup to save the changes.
   -A green success message will confirm the update.

4. Delete a Show (for Admin)
   -Locate the show using the search function.
   -Click the "Delete" button on the show card.
   -A popup will ask you to re-enter the name of the show to confirm deletion.
   -Click "Delete" in the popup to remove the show from the system.
   -A green success message will confirm successful deletion.

5. View and Update Your Profile (User)  
   -After logging in, click the profile icon in the top navigation bar.  
   -This will take you to your personal user profile page.  
   -The profile displays your full name, username, phone number, email, and password (masked).  
   -Click the "Update Profile" button to modify your personal information.  
   -A form will open allowing you to edit any field.  
   -After saving, the changes will be reflected immediately in your profile view.  
   -You must be logged in to access or edit your profile.

6. Admin Dashboard (Admin)  
   -When an admin logs in, they are automatically redirected to the Admin Dashboard.  
   -The dashboard displays the admin’s own information at the top of the page.  
   -Below that, there is a list of all users registered on the platform.  
   -Each user entry includes buttons to:  
    • View full user info  
    • Delete the user account  
   -A "Users" tab allows easy navigation between the list and individual user profiles.  
   -There is also a dropdown menu with access to Add Show and Admin Profile sections.

Additional Notes
-Hidden shows do not appear for normal users.
-Success/fail messages will be shown at the top of the page and disappear after a few seconds.
-Images are displayed next to the info box and always retain their original aspect ratio.
-All popups can be closed by clicking the "X" button or clicking outside the popup area.
-User authentication is protected using secure cookies for added safety.

=========================================================================================================

1. Tracking cookie: location cookie to track user's location that you can see if you go to:
   inspect -> application -> under cookies -> scroll down -> select "userRegion" -> check "Show url decoded" -> now you see the region of your user

2. Authentication cookie: To keep users securely logged in, we added cookie-based login using JWT tokens. After a user signs in, the server stores a token in a secure cookie. This cookie helps the frontend know who the user is, without putting the token in localStorage, making it safer and better protected against browser-based attacks.

3. Personalization cookie: Used to change the theme from light to dark. Some users do not like the light theme as it is very bright and blinding so very helpful and accomodating to different types of users.

4. Functional cookie: when a user selects seats on the seat map, it gets saved in a cookie and remembered for when the user wants to navigate away. very practical and helpful so user doesn't feel the need to stay on webpage. seats stay selected for 15 mins

=========================================================================================================

Admin account: riyou@gmail.com : Password123!

User account: pomme2267.dl@gmail.com : Password123!
