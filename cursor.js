import { GoogleGenAI} from "@google/genai";
import dotenv from "dotenv"
import {platform} from "os";
import { exec } from "child_process";
import { promisify } from "util";
import readlineSync from "readline-sync"
import { mkdir } from "fs";

dotenv.config();

const history = [];
const ai = new GoogleGenAI({apiKey : process.env.GEMINI_API_KEY})

const asyncExecute = promisify(exec);



async function CommandExecuter({ command }) {
    try {
        const {stdout , stderr} = await asyncExecute(command);
        if (stderr) {
            return `Error : ${stderr}`;
        }

        return `Success : ${stdout} || Task Executed Completely`;
        
    } catch (error) {
        return `Error : ${error}`;
    }

}

const CommandExecuterDeclaration = {
    name : "CommandExecuter",
    description : "Run/Execute a single terminal/shell command . A command can be to create folder , file , write on file , edit file or delete file",
    parameters : {
        type : 'OBJECT',
        properties : {
            command : {
                type : 'STRING',
                description : "it will be a single terminal command. Ex: mkdir 'calculator'"
            },
           
        },
        required : ['command']
    }
}



const availableTools = {
   CommandExecuter : CommandExecuter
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
                    systemInstruction : `You are an Website builder expert. you have to create the frontend of the website by analyzing user's query
                    you have excess of tool , which can run or execute any shell or terminal command.

                    current user operating system is : ${platform}
                    Give command to the user according to its operating system support

                    <--- what is your job --->
                    1: Analyze the user query to see what type of website user want to build
                    2: give them command one by one , step by step
                    3: Use available tool executeCommand
                    
                    // Now you can give them command in following below
                    1: First create a folder Ex: mkdir "calculator"
                    2: Inside the folder , create index.html Ex: touch "calculator/index.html"
                    3. then create style.css : same as above
                    4. then create script.js
                    5. then write a code in existing file

                    you have to provide the terminal or shell command to user , they will directly execute it

                    `,
                    tools : [{
                        functionDeclarations : [CommandExecuterDeclaration]
                    }]
                }
            });
        
            if (response.functionCalls && response.functionCalls.length > 0) {
                const {name , args} = response.functionCalls[0];
                console.log(response.functionCalls[0] , "...");
                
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
    console.log("I'm a cursor. let's create a website");
    const userProblem = readlineSync.question("Ask me Anything --> ");
    await runAgent(userProblem);
    main();
}

main();