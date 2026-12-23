// --------------- IMPORTS ------------------- //
const dotenv = require('dotenv')
dotenv.config()

const express = require('express')
const mongoose = require('mongoose')
const methodOverride = require('method-override')
const morgan = require('morgan')
const session = require('express-session')
const { MongoStore } = require('connect-mongo')

const authCtrl = require('./controllers/auth.js')
const listingsCtrl = require('./controllers/listings.js')
const isSignedIn = require('./middleware/is-signed-in.js')
const passUserToView = require('./middleware/pass-user-to-view.js')

const app = express()

// ---------- MONGODB CONNECTION ------------- //
mongoose.connect(process.env.MONGODB_URI)

mongoose.connection.on('connected', () => {
  console.log(`Connected to MongoDB ${mongoose.connection.name}`)
})

// -------------- MIDDLEWARE ----------------- //
app.use(express.urlencoded({ extended: false }))
app.use(methodOverride('_method'))
app.use(express.static('public'))
app.use(morgan('dev'))

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
    }),
  })
)

app.use(passUserToView)

// ---------------- ROUTES ------------------- //
app.get('/', authCtrl.home)
app.get('/auth/sign-up', authCtrl.showSignUpForm)
app.post('/auth/sign-up', authCtrl.signUp)
app.get('/auth/sign-in', authCtrl.showSignInForm)
app.post('/auth/sign-in', authCtrl.signIn)
app.delete('/auth/sign-out', authCtrl.signOut)
app.get('/dashboard', isSignedIn, authCtrl.showDashboard)

// Listings routes (CRUD + Ownership + Favorites + Questions)
app.get('/listings', listingsCtrl.index)
app.get('/listings/new', isSignedIn, listingsCtrl.showNewForm)
app.post('/listings', isSignedIn, listingsCtrl.create)
app.get('/listings/:listingId', listingsCtrl.show)
app.get('/listings/:listingId/edit', isSignedIn, listingsCtrl.edit)
app.put('/listings/:listingId', isSignedIn, listingsCtrl.update)
app.delete('/listings/:listingId', isSignedIn, listingsCtrl.deleteListing)
app.post('/listings/:listingId/favorites', isSignedIn, listingsCtrl.favorite)
app.delete('/listings/:listingId/favorites', isSignedIn, listingsCtrl.unfavorite)
app.post('/listings/:listingId/questions', isSignedIn, listingsCtrl.createQuestion)

// 404 Splat Route (always keep at the bottom)
app.get('/*splat', (req, res) => {
  res.render('error.ejs', { message: '404 Page Not Found' })
})

// ------------ SERVER LISTENING ------------- //
const port = process.env.PORT ? process.env.PORT : '3000'

app.listen(port, () => {
  console.log(`The express app is ready on port ${port}!`)
})
