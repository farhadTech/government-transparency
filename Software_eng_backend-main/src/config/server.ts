import dotenv from "dotenv";

dotenv.config();

import express from "express";

import connectDB
  from "./db";
const app = express();

app.use( express.json() );

connectDB();

app.get( "/", ( req, res ) => {
  res.send( "API Running" );
} );

app.listen( 5000, () => {
  console.log(
    "Server running on 5000"
  );
} );
