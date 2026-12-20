const bcrypt = require('bcrypt')
const User = require('../models/user.js')
const home = (req, res) => {
 res.render('home.ejs')
}
const showSignUpForm = (req, res) => {
 res.render('auth/sign-up.ejs')
}
const signUp = async (req, res) => {
 const userInDatabase = await User.findOne({ username: req.body.username })
 if (userInDatabase) {
   return res.send('Username already taken.')
 }
 if (req.body.password !== req.body.confirmPassword) {
   return res.send('Password and Confirm Password must match')
 }
 const hashedPassword = bcrypt.hashSync(req.body.password, 10)
 req.body.password = hashedPassword
 const user = await User.create(req.body)
 req.session.user = {
   username: user.username,
   _id: user._id,
 }
 req.session.save(() => {
   res.redirect('/')
 })
}
const showSignInForm = (req, res) => {
 res.render('auth/sign-in.ejs')
}
const signIn = async (req, res) => {
 const userInDatabase = await User.findOne({ username: req.body.username })
 if (!userInDatabase) {
   return res.send('Login failed. Please try again.')
 }
 const validPassword = bcrypt.compareSync(
   req.body.password,
   userInDatabase.password
 )
 if (!validPassword) {
   return res.send('Login failed. Please try again.')
 }
 req.session.user = {
   username: userInDatabase.username,
   _id: userInDatabase._id,
 }
 req.session.save(() => {
   res.redirect('/')
 })
}
const signOut = (req, res) => {
 req.session.destroy(() => {
   res.redirect('/')
 })
}
const showDashboard = (req, res) => {
 res.render('dashboard.ejs')
}
module.exports = {
 home,
 showSignUpForm,
 signUp,
 showSignInForm,
 signIn,
 signOut,
 showDashboard,
}
