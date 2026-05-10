import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();


// We will be studying:
// How OpenAl models work
// The "Few Shot" approach
// Setting up a request
// Temperature
// Tokens
// The "Stop Sequence"
// Tools
// Frequency and Presence Penalties

// THE OPENAI API
// Each request to the API:
// 1. A model
// A Large Language Model is an algorithm that uses training data to recognize patterns and make predictions or decisions.

// 2. An array of messages
// 3. Other optional settings

// flow ---------->

// System Instructions
//         ↓
// User Input
//         ↓
// Messages Array Sent to OpenAI
//         ↓
// AI Generates Assistant Response
//         ↓
// Output Returned


// The System Object Message
// "You will be asked for holiday recommendations by a tourist. Answer as if you were an experienced tour operator and give no more than three recommendations per answer. Always give friendly, chatty answers."

// The User Object Message
// "Can you recommend a holiday destination for January. I like warm weather and want to swim in the sea. But no sharks!"


// chat completions API ------>
// Chat models take a list of messages as input and return a model-generated message as output. Although the chat format is designed to make multi-turn conversations easy, it's just as useful for single-turn tasks without any conversation.
// An example Chat completions API call looks like the following:

// 
//  defaultHeaders: {},
const openAi = new OpenAI({
    apiKey : process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
})

console.log("my name is yash");

const messages = [
    {role : "system" , content : "you are a helpful general knowledge expert"},
    {role : "user" , content : "who invented the television?"}
]

const response = await openAi.chat.completions.create({
    model: "openai/gpt-oss-120b:free",
    messages: messages
    
})

console.log(response.choices[0].message , "resp...");

