import "dotenv/config";

import http from "http";

import connectDB
  from "./config/db";

import createApp
  from "./server";

import { initSocket } from "./socket/socket";

const PORT = parseInt(
  process.env.PORT ?? "5000",
  10
);

const start =
  async (): Promise<void> => {

    await connectDB();

    const app =
      createApp();

    // Create HTTP server
    const httpServer =
      http.createServer( app );

    // Initialize socket
    initSocket( httpServer );

    // Start server
    httpServer.listen(
      PORT,

      () => {

        console.log(
          `\n🚀 Server: http://localhost:${ PORT }`
        );

        console.log(
          `🔗 Health: http://localhost:${ PORT }/health`
        );

        console.log(
          `🚨 Emergency API: http://localhost:${ PORT }/api/emergency\n`
        );
      }
    );

    const shutdown =
      ( sig: string ) => {

        console.log(
          `\n${ sig } received — shutting down`
        );

        httpServer.close(
          () => process.exit( 0 )
        );
      };

    process.on(
      "SIGTERM",

      () => shutdown( "SIGTERM" )
    );

    process.on(
      "SIGINT",

      () => shutdown( "SIGINT" )
    );
  };

start();
