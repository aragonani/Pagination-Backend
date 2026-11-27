
const mongoose = require("mongoose");
require("dotenv").config();


const userSchema = mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    gender: {type:String, required: true},
    city: {type:String},
}, { timestamps: true })

const User = mongoose.model('users', userSchema)

const TOTAL_USERS = Number(process.argv[2]) || 1000;
const BATCH_SIZE = 1000;

const firstNames = [
    "Ashish", "Rahul", "Amit", "Rohit",
    "Ankit", "Vikas", "Ravi", "Karan",
    "Priya", "Neha", "Sneha", "Pooja",
    "Simran", "Anjali", "Kavita", "Riya"
];

const lastNames = [
    "Shukla", "Verma", "Gupta", "Singh",
    "Yadav", "Mishra", "Pandey", "Sharma",
    "Patel", "Kumar", "Agarwal", "Tiwari"
];
const cities = [
    "Delhi", "Mumbai", "Lucknow",
    "Prayagraj", "Kanpur", "Varanasi",
    "Jaipur", "Pune", "Bangalore"
];

function getRandomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

function generateUser(index, runId) {
    const firstName = getRandomItem(firstNames);
    const lastName = getRandomItem(lastNames);

    const name = `${firstName} ${lastName}`;

    return {
        name,
        email: `seed_${runId}_${index}@example.com`,
        gender: getRandomItem(["Male", "Female"]),
        city: getRandomItem(cities)
    };
}


async function seedUsers() {
    try {
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            throw new Error("MONGO_URI is not set in the .env file");
        }

        await mongoose.connect(mongoUri);

        console.log("MongoDB connected");

        const runId = `${Date.now()}_${process.pid}`;

        let insertedCount = 0;

        for (
            let start = 0;
            start < TOTAL_USERS;
            start += BATCH_SIZE
        ) {
            const currentBatchSize = Math.min(
                BATCH_SIZE,
                TOTAL_USERS - start
            );

            const users = Array.from(
                { length: currentBatchSize },
                (_, i) => generateUser(start + i, runId)
            );

            await User.insertMany(users, {
                ordered: true
            });

            insertedCount += users.length;

            console.log(
                `Inserted: ${insertedCount}/${TOTAL_USERS}`
            );
        }

        console.log(
            `Successfully seeded ${insertedCount} users`
        );

    } catch (error) {
        console.error("Seeding failed:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB disconnected");
    }
}

seedUsers();