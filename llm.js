import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync"
import dotenv from "dotenv";
import { text } from "@openrouter/sdk/lib/matchers.js";

dotenv.config();

const ai = new GoogleGenAI({apiKey : process.env.GEMINI_API_KEY});

// basic question -------->

// async function main() {
//   const response = await ai.models.generateContent({
//     model: "gemini-3-flash-preview",
//     contents: "Explain how AI works in a few words",
//   });
//   console.log(response.text);
// }


// list of messages for memory --------->
// async function main() {
//   const response = await ai.models.generateContent({
//     model: "gemini-3-flash-preview",
//     contents: [
//         {
//             role : "user",
//             parts : [{text : "My name is Yash Garg"}]
//         },
//         {
//             role : "model",
//             parts : [{text : "Hello Yash Garg! It's nice to meet you. How can I help you today?"}]
//         },
//                 {
//             role : "user",
//             parts : [{text : "What is my name"}]
//         },

//     ],
//   });
//   console.log(response.text); // Your name is **Yash Garg**. How can I help you today?
// }
// await main();


// using cli for chatting (manually) --------------->
// const History = [];
// async function Chatting(userQuestion){

//     History.push({
//         role : "user",
//         parts : [{text: userQuestion}]
//     })

//     const response = await ai.models.generateContent({
//         model : "gemini-3-flash-preview",
//         contents : History,
//     })

    
//     History.push({
//         role: "model",
//         parts : [{text : response.text}]
//     })
//     console.log("\n");
//     console.log(response.text);
// }

// async function main() {
//     const userQuestion = readlineSync.question("Ask me Anything : ");
//     await Chatting(userQuestion);
//     main();
// }

// main();


// chatting with history (automatic) ----------------->
const chat = ai.chats.create({
    model : "gemini-3-flash-preview",
    history : [],
})

async function main() {
    const userProblem = readlineSync.question("Ask me anything : ");
    const response = await chat.sendMessage({
        message : userProblem
    }) 
    console.log("\n");
    console.log(response.text);
    main();
}

main();
