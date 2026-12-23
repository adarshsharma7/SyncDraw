import mongoose from "mongoose";
import dns from "dns";
import dnsPromises from "dns/promises";

const dbObj = {};

export const dbConnect = async () => {
  if (mongoose.connection.readyState === 1 || dbObj.dbConnect === 1) {
    console.log("DB Already connected");
    return;
  }

  try {
    try {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
      dnsPromises.setServers(["8.8.8.8", "1.1.1.1"]);
    } catch {
      // Ignore if environment disallows overriding DNS servers
    }

    const db = await mongoose.connect(`${process.env.MONGO_DB_LINK}/${process.env.DATA_BASE_NAME}`);
    dbObj.dbConnect = db.connections[0].readyState;
    console.log("db Connected");
  } catch (error) {
    console.log("DB Connection failed", error);
    throw error;
  }
};





