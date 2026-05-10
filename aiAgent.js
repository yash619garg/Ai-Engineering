import { GoogleGenAI} from "@google/genai";
import dotenv from "dotenv"
import fs from "fs";
import { type } from "os";
import readlineSync from "readline-sync"
import { text } from "stream/consumers";

dotenv.config();

const history = [];
const ai = new GoogleGenAI({apiKey : process.env.GEMINI_API_KEY})

function sum({num1 , num2}){
    return num1+num2;
}


function prime({num}){
    if (num < 2) {
        return false;
    }
    for (let i = 2; i <= Math.sqrt(num); i++) {
        if (num % i == 0) {
            return false;
        }
    }

    return true;
}

async function GetWeather({ location }) {
    if (!location) {
        throw new Error("Location is required");
    }

    const cleanLocation = location.trim().replace(/[^\w\s]/gi, "");

    const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cleanLocation}&appid=${process.env.WEATHER_API_KEY}&units=metric`
    );

    if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.list && data.list.length > 0) {
        const weather = data.list[0];
        return {
            temperature: weather.main.temp,
            description: weather.weather[0].description,
            humidity: weather.main.humidity,
            windSpeed: weather.wind.speed
        };
    }

    throw new Error("No weather data found");
}

const sumDeclaration = {
    name : "sum",
    description : "Get the sum of 2 numbers",
    parameters : {
        type : 'OBJECT',
        properties : {
            num1 : {
                type : 'NUMBER',
                description : "it will be the first number for addition. ex : 10"
            },
            num2 : {
                type : 'NUMBER',
                description : "it will be the second number for addition. ex : 20"
            }
        },
        required : ['num1' , 'num2']
    }
}

const weatherDeclaration = {
    name : "GetWeather",
    description : "Get the current weather of any city or location . ex : delhi  ",
    parameters : {
        type : 'OBJECT',
        properties : {
            location : {
                type : 'STRING',
                description : "it will be the location name like delhi"
            },
        },
        required: ['location']
    }
}

const primeDeclaration = {
    name : "prime",
    description : "Get if number is prime or not",
    parameters : {
        type : 'OBJECT',
        properties : {
            num : {
                type : 'NUMBER',
                description : "it will be the number to find it is prime or not . ex : 10"
            },
        },
        required: ['num']
    }
}

const availableTools = {
    sum : sum,
    prime : prime,
    GetWeather : GetWeather

}

async function runAgent(userProblem) {
    history.push({
        role : "user",
        parts : [{text : userProblem}]
    })

    // because let assume user problem is tell me sum of 2 and 9 and weather of delhi so llm will run this 2 times
    while (true) {
        
            const response = await ai.models.generateContent({
                model : "gemini-3-flash-preview",
                contents : history,
                config : {
                    systemInstruction : `You are an ai agent, you have access of 3 tools : to find sum of 2 numbers , find number is 
                    prime or not and find weather of a location . use these tools when ever required . if user ask anything else then reply fuck you `,
                    tools : [{
                        functionDeclarations : [sumDeclaration , primeDeclaration , weatherDeclaration]
                    }]
                }
            });
        
            // console.log(response , "resp...");
            if (response.functionCalls && response.functionCalls.length > 0) {
                const {name , args} = response.functionCalls[0];
                const funCall = availableTools[name];
                const result = await funCall(args);
                
                // now we will push model response and function result both into the history
                // history.push({
                //     role : "model",
                //     parts :[{
                //         functionCall : response.functionCalls[0]
                //     }]
                // })

                
                // Gemini expects internal metadata (called thought_signature) when you resend a function call.
                history.push(response.candidates[0].content);
        
                const functionResponsePart = {
                    name : name,
                    response : {
                        result : result
                    }
                } 
        
                history.push({
                    role : "user",
                    parts : [{
                        functionResponse : functionResponsePart
                    }]
                })
        
                
            }
            else{
                history.push({
                    role : "model",
                    parts : [{text : response.text}]
                })
                console.log(response.text);
                break;
            }
        
    }
}

async function main() {
    const userProblem = readlineSync.question("Ask me Anything --> ");
    await runAgent(userProblem);
    main();
}

main();