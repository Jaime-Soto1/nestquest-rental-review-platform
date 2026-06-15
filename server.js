/* 
    Require modules need to install for this progarm to work.
    npm install express
    npm install express-session
    npm install mysql2
    npm install bcrypt

    to run server in terminal type: node server.js
    to stop server control + c
*/

/* Var name and initalize to use the above modules */
const express =require('express');
const mysql=require('mysql2');
require('dotenv').config();
const session =require('express-session');
const path = require('path'); 
const bcrypt=require('bcryptjs');
const app=express();
const port=3000;

/*My connection to the database with is required info to connect. */
const databaseConnect=mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'comp-440_project'
});

/* middleware that will retrive files in the public folder, in this case that holds style.css and script.js. */
app.use(express.static('public'));

// allow the use of difffent html pages in public folder.
app.use('/public', express.static(path.join(__dirname, 'public'))); 

//middleware that will handle the json request.
app.use(express.json());

/* useing the express-session for session create.
need for saving the user login
*/
app.use(session({
    secret:'secret',
    resave: false,
    saveUninitialized: false
}));

// post function for signup, check if all fields have any entry, checks if username is already in database, hashs password , then inserts into database
app.post('/signUp', async (req,res)=>
{
    const {username,password,firstName,lastName,email,phone}=req.body;
            
    try
    {
        if(!username || !password || !firstName || !lastName || !email || !phone)
        {
            return res.status(400).json({error: 'All fields are required.'});
        }

        const [loggedInUser] = await databaseConnect.promise().query('SELECT * FROM user WHERE username = ?', [username]);

        if(loggedInUser.length>0)
        {
            return res.status(400).json({error: 'Username already exists.'});
        }

        const hashingPassword=await bcrypt.hash(password,8);
        await databaseConnect.promise().query('INSERT INTO user(username,password,firstName,lastName,email,phone) VALUES(?,?,?,?,?,?)', [username,hashingPassword,firstName,lastName,email,phone]);
        res.status(201).json({message:'New user created'});

    }
    catch(error)
    {
        console.error('Error during signup:', error);
        res.status(500).json({ error: error.message});
    }

});
        
// post for login feature
app.post('/login', async (req,res)=>
{   
    //assgned the info provided by user
    const {username,password}=req.body;
    try
    {
        //checks if there is info in these vars, if not error message
        if(!username || !password)
        {
            return res.status(400).json({ error: 'Both username and password needed to login.'});
        }
            //checks if the username is in the database
            const [loggedInUser] = await databaseConnect.promise().query('SELECT * FROM user WHERE username = ?', [username]);
            // if username doesnt exist in database error message
            if(loggedInUser.length===0)
            {
                return res.status(401).json({ error: 'Username does not exist'});
            }
            // check to see if password matches using bcrypt encrypt. 
            const matchPassword=await bcrypt.compare(password, loggedInUser[0].password);
            // if all checks out user is logged in
            if(matchPassword)
            {
                req.session.loggedIn=true;
                req.session.username=loggedInUser[0].username;
                res.status(200).json({
                            message:'Login successful',
                            username: loggedInUser[0].username
                        });
            }
            else
            {
                return res.status(400).json({ error: 'Password is incorrect.'});
            }
            }
            catch(error)
            {
                console.error('Error during login:', error);
                res.status(500).json({ error: error.message});
            }
});

//post to add a rental into the rentals database table
app.post('/addRental', async (req,res)=>
{
    // vars that will hold the inputted data from user
    const {address,description,features,price}=req.body;

    // gets the logged in user's username
    const username = req.session.username;

    // if checks if the user is not logged in, and if any of the fields are empty
    if(!req.session.username)
    {
        return res.status(500).json({ error: 'Must be logged in to add rentals' });
    }
    if(!address||!description||!features||!price)
    {
        return res.status(400).json({error: 'All fields are required.'});
    }
    //try catch
    try
    {
        // query to check the database if teh logged in user has hit the database limit of 2
        const [LimitCounter]=await databaseConnect.promise().query(
               'SELECT COUNT(*) AS count FROM rentals WHERE username = ? AND created_date >= DATE_SUB(NOW(), INTERVAL 1 DAY)', [username]);

        //if check that check if limitCounter is greater then 2
        if (LimitCounter[0].count>=2)
        {
            return res.status(500).json({ error: 'Daily limit of adding rentals reached.' });
        }
        else
        {
            // query that will insert the enter fields into the database usign parameter data to avoid mysql injections attacks
            const [insertRow] = await databaseConnect.promise().query(
                    'INSERT INTO rentals (username, address, description,features,price) VALUES(?,?,?,?,?)',
                    [username,address,description,features,price]);
            
            // if else checks that will display a message 
            if (insertRow.affectedRows>0)
            {
                res.status(201).json({message:'New rental added'});
            }
            else
            {
                res.status(500).json({ error: 'Failed to add rental unit' });
            }
        }
    }
    catch(error)
    {
        console.error('Error during add rental:', error);
        res.status(500).json({ error: error.message});
    }  
});

// post that will add a review to database
app.post('/addReview', async(req,res)=>
{
    // vars that will hold the inputted data from user
    const {rentalId,rating,description}=req.body;
    // gets the logged in user's username
    const username =req.session.username;

    // if checks if the user is not logged in, and if any of the fields are empty
    if(!req.session.username)
    {
        return res.status(500).json({ error: 'Must be logged in to add a review' });
    }
    if(!rentalId||!rating||!description)
    {
         return res.status(400).json({error: 'All fields are required.'});
    }
    
    //try catch
    try
    {   
        // query check to see if the rental has been reviewed by logged in user 
        const checkExistingReview= await databaseConnect.promise().query( 'SELECT 1 FROM reviews WHERE rentalId=? AND username=?',[rentalId,username])

        // if the check is greater then zero 
        if(checkExistingReview[0].affectedRows > 0)
        {
            return res.status(400).send('User has already review this rental.');
        }
        else
        {
            // inserts the review into the reviews table.
            const [insertRow] = await databaseConnect.promise().query(
                'INSERT INTO reviews (rentalId,username,rating, description) VALUES(?,?,?,?)',
                [rentalId,username,rating,description]);
            
            // if else checks that will display a message 
            if (insertRow.affectedRows>0)
            {
                 res.status(201).json({message:'New review added'});
            }
            else
            {
                res.status(500).json({ error: 'Failed to add review' });
            }
        }
    }
    catch(error)
    {
                console.error('Error during adding review:', error);
                res.status(500).json({ error: error.message});
    }
});

/* get function to get the index.html and display it when connecting to localhost:3000.
req will be the requested.
res will be what is sent back.
res.sendFile(__direname+ ) will need to be changed if index.html isnt in the same folder as server.js with this code. 
*/
app.get('/',(req,res)=>{
    res.sendFile(__dirname + '/index.html');
});


app.get('/redirect', (req, res) => {
    res.redirect(302, '/');
});

//get to see if the user is logged in.uses session
app.get('/checkSession', (req, res) => {
    if (req.session.loggedIn) {
      res.json({ loggedIn: true, username: req.session.username });
    } else {
      res.json({ loggedIn: false });
    }
  });

// get that will search for rentals with the feature inputed by user
app.get('/search', async(req,res)=>{
    //var to hold the string use entered
    const results=req.query.feature;
    //if check to if results is empty to send a error message
    if(!results)
    {
        return res.status(400).json({error: 'Not feature to search entered'})
    }
    //try catch
    try
    {
        // query to select multiple rows in rentals table with features that match the input from user.
        const [rows]=await databaseConnect.promise().query('SELECT * FROM rentals WHERE features LIKE ?', [`%${results}%`]);
        res.status(200).json(rows);
    }
    catch(error)
    {
        console.error('Error in searching:',error);
        res.status(500).json({error: error.message});
    }
});

app.get('/searchGoodReviews', async (req, res) => {
    const username = req.query.username;
    try {
        const [rows] = await databaseConnect.promise().query(`
            SELECT DISTINCT 
                r.rentalId, 
                r.username AS owner, 
                r.address, 
                r.description, 
                r.features, 
                r.price
            FROM rentals r
            LEFT JOIN reviews rv ON r.rentalId = rv.rentalId
            WHERE r.username = ?
            GROUP BY r.rentalId
            HAVING COUNT(rv.rating) > 0 
               AND SUM(CASE WHEN rv.rating NOT IN ('excellent', 'good') THEN 1 ELSE 0 END) = 0;
        `, [username]);
        res.json(rows);
    } catch (error) {
        console.error('Error in searching good reviews only:', error);
        res.status(500).json({ error: error.message });
    }
});


// app.get got for phase 3 feature of getting the username of the user/users with the most amount of post in that day
app.get('/topPosters', async(req,res)=>{

    //const var to how the user inputted date to search with.
    const searchDate=req.query.created_date;
    // if condition to check for if the searchDate isnt empty. If so error message
    if(!searchDate)
    {
        return res.status(400).json({error: 'Search date not found'})
    }
    //try catch method
    try
    {
        // rows vars that will hold the result for the mysql query. Will find username in rentals table count all there post a
        const [rows]=await databaseConnect.promise().query(
            ` SELECT username, COUNT(*) AS postCounted
              FROM rentals
              WHERE created_date=?
              GROUP BY username
              HAVING COUNT(*)= (
                SELECT MAX(postCounted)
                FROM (
                    SELECT COUNT(*) AS postCounted
                    FROM rentals
                    WHERE created_date = ?
                    GROUP BY username
                ) AS counts
              );
            `,
            [searchDate,searchDate]
        );
        // returns what was found
        res.status(200).json(rows);
    }
    //catch error message for when try fails.
    catch(error)
    {
        console.error('Error in searching:',error);
        res.status(500).json({error: error.message});
    }
});


//get the will retrive the reviews with poor ratings
app.get('/getPoor',async(req,res)=>{
    //try catch
    try
    {
        // querys the database for usernames in reviews table with poor rating in their review.
        const [rows]=await databaseConnect.promise().query('SELECT DISTINCT username, rating, rentalId FROM reviews WHERE rating = "poor";');
        res.json(rows);
    }
    catch(error)
    {
        console.error('Error in searching for poor rated reviews:',error);
        res.status(500).json({error: error.message}); 
    }
});

// get for the most expensive rental in database
app.get('/getExpensive',async(req,res)=>{
    const searchfeature=req.query.features;
    if(!searchfeature)
    {
        return res.status(400).json({error: 'Search field is empty please enter a search query.'})
    }
    //try catch async
    try 
    {
        // querys the database get the selected columns from rental table orders by the highest prices in frist position and return that.
        const [row] = await databaseConnect.promise().query(`SELECT rentalId,address,description,features,price 
                                                                FROM rentals
                                                                WHERE features LIKE ?
                                                                ORDER BY price DESC
                                                                LIMIT 1;
          `, [`%${searchfeature}%`]); // parameterized query for safety
        res.json(row[0]);
    } 
    catch (error)
    {
        console.error('Error in searching for most expensive rental:',error);
        res.status(500).json({error: error.message});    
    }
});

// cuurent error return only 1 user
// Search users who reviewed at least two rental units on the same day with two specific features entered
app.get('/reviewsOnSameDay', async(req, res) => {
    //Two variables from features X and Y that we enter
    const rentalOne=req.query.feature1;
    const rentalTwo=req.query.feature2;

    if(!rentalOne && !rentalTwo)
    {
        return res.status(400).json({error: 'Please enter two rental features.'})
    }
    try
    {
        // Takes two inputs from user that will be used to search the database for matching input in the features column.
        // Then finds the user or users that have rentals with those two inputs and if they were posted on the same date
        const [rows]=await databaseConnect.promise().query( 
            `SELECT DISTINCT u1.username, u1.created_date, u1.features AS feature1, u2.features AS feature2 
            FROM rentals u1 
            JOIN rentals u2 
            ON u1.username = u2.username 
            AND u1.created_date = u2.created_date 
            AND u1.rentalId != u2.rentalId 
            WHERE u1.features = ? AND u2.features = ?;`,
            [rentalOne, rentalTwo]);
        res.status(200).json(rows);
    }
    catch (error)
    {
        console.error('Error in searching for users with two rental units on same day:',error);
        res.status(500).json({error: error.message});    
    }
});

app.get('/task6', async (req, res) => {
    try {
        const [rows] = await databaseConnect.promise().query(`
           SELECT DISTINCT r.username
FROM rentals r
LEFT JOIN reviews rev ON r.rentalId = rev.rentalId
GROUP BY r.username
HAVING SUM(CASE WHEN rev.rating = 'poor' THEN 1 ELSE 0 END) = 0
   AND COUNT(r.rentalId) > 0;


        `);
        res.status(200).json(rows);
    } catch (error) {
        console.error('Error during Task 6 query:', error);
        res.status(500).json({ error: 'An error occurred while fetching data for Task 6.' });
    }
});



/*Debuging-testing function that will console out if the server connects or not. Not  */
databaseConnect.connect(err=>{
    if(err)
    {
        console.error('Error connection to MySql failed.',err);
    }
    else
    {
        console.log('MySql successfully connected.');
    }
});

/*  to have the server listen in on assiigned port and control+c to stop it. */
app.listen(port,()=>{});



//maybe delete
/*
    app.get('/pages/:page', (req, res) => {
    const page = req.params.page;
    const filePath = path.join(__dirname, 'pages', page + '.html');
    res.sendFile(filePath);






    // get for the most expensive rental in database
app.get('/getExpensive',async(req,res)=>{
    //try catach async
    try 
    {
        // querys the database get the selected columns from rental table orders by the highest prices in frist position and return that.
        const [row]=await databaseConnect.promise().query( `SELECT features, MAX(price) AS price
                                                            FROM rentals
                                                            GROUP BY features;
                                                            `);
        res.json(row);
    } 
    catch (error)
    {
        console.error('Error in searching for most expensive rental:',error);
        res.status(500).json({error: error.message});    
    }

});

});
*/