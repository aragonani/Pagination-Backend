const mongoose = require("mongoose");
require("dotenv").config();

// Post Schema
const postSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    caption: {
        type: String,
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Post = mongoose.model("posts", postSchema);

const TOTAL_POSTS = Number(process.argv[2]) || 1000;
const BATCH_SIZE = 1000;

// Dummy captions
const captions = [
    "Enjoying the little things in life.",
    "Another beautiful day!",
    "Making memories that last forever.",
    "Weekend vibes!",
    "Exploring new places.",
    "Life is better with good friends.",
    "Coffee and good conversations.",
    "Living my best life.",
    "A moment worth capturing.",
    "Never stop exploring.",
    "Chasing dreams and sunsets.",
    "Good food, good mood.",
    "Nature always brings peace.",
    "Work hard, travel harder.",
    "Happiness is a journey, not a destination.",
    "Starting the day with positive energy.",
    "Collecting moments, not things.",
    "Somewhere away from the city.",
    "Small steps towards big dreams.",
    "Creating my own sunshine."
];

// Dummy image URLs
const imageUrls = [
    "https://picsum.photos/id/10/1080/1080",
    "https://picsum.photos/id/20/1080/1080",
    "https://picsum.photos/id/29/1080/1080",
    "https://picsum.photos/id/42/1080/1080",
    "https://picsum.photos/id/50/1080/1080",
    "https://picsum.photos/id/64/1080/1080",
    "https://picsum.photos/id/76/1080/1080",
    "https://picsum.photos/id/82/1080/1080",
    "https://picsum.photos/id/96/1080/1080",
    "https://picsum.photos/id/100/1080/1080"
];

// Get a random item from an array
function getRandomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// Generate a random date within the last one year
function getRandomDate() {
    const end = Date.now();

    const start = end - 365 * 24 * 60 * 60 * 1000;

    return new Date(
        start + Math.random() * (end - start)
    );
}

// Generate a dummy post
function generatePost(userIds) {
    return {
        userId: getRandomItem(userIds),
        caption: getRandomItem(captions),
        imageUrl: getRandomItem(imageUrls),
        createdAt: getRandomDate()
    };
}

// Seed posts into MongoDB
async function seedPosts() {
    try {
        const mongoUri = process.env.MONGO_URI;

        if (!mongoUri) {
            throw new Error(
                "MONGO_URI is not set in the .env file"
            );
        }

        await mongoose.connect(mongoUri);

        console.log("MongoDB connected");

        // Fetch existing user IDs from the users collection
        const users = await mongoose.connection
            .collection("users")
            .find({}, { projection: { _id: 1 } })
            .toArray();

        const userIds = users.map((user) => user._id);

        if (userIds.length === 0) {
            throw new Error(
                "No users found. Please seed users first."
            );
        }

        console.log(`Found ${userIds.length} users`);

        let insertedCount = 0;

        for (
            let start = 0;
            start < TOTAL_POSTS;
            start += BATCH_SIZE
        ) {
            const currentBatchSize = Math.min(
                BATCH_SIZE,
                TOTAL_POSTS - start
            );

            const posts = Array.from(
                { length: currentBatchSize },
                () => generatePost(userIds)
            );

            await Post.insertMany(posts, {
                ordered: true
            });

            insertedCount += posts.length;

            console.log(
                `Inserted: ${insertedCount}/${TOTAL_POSTS}`
            );
        }

        console.log(
            `Successfully seeded ${insertedCount} posts`
        );

    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();

        console.log("MongoDB disconnected");
    }
}

seedPosts();