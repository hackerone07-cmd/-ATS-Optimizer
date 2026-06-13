import mongoose from "mongoose"


/**
 * -job title: string
 * -job description schema : string
 * -resume text  : string
 * - self description : string
 * 
 * 
 * --matchScore : Number
 * 
 * --technical question :  [{
 *               question : "" ,
 *              intention : "" ,
 *              answer : "" ,
 *              }]
 * 
 * --behavioral questions : [{
 *               question : "" ,
 *              intention : "" ,
 *              answer : "" ,
 *             }]
 * 
 * --skill gaps :  [{
 *            skill : "" ,
 *            severity : "" ,
 *            type : string,
 *            enum: ["low", "medium", "high"]
 *             }]
 *
 *  --preparation plan : [{
 *             day: number,
 *             focus: string
 *              tasks: [string]
 *          }]
 * -
 * 
 */


const technicalQuestionSchema = new mongoose.Schema({
    question: {
        type:String,
        required: [true, "Technical questions is required"]

    },
    intention:{
        type:String,
        required: [true, "Intentions are required"]
    },
    answer:{
        type:String,
        required:[true, "Answer is required"]
    }
},{_id:false})

const behavioralQuestionSchema = new mongoose.Schema({
    question: {
        type:String,
        required: [true, "Technical questions is required"]

    },
    intention:{
        type:String,
        required: [true, "Intentions are required"]
    },
    answer:{
        type:String,
        required:[true, "Answer is required"]
    }
},{_id:false} )

const skillGapSchema = new mongoose.Schema({
    skill:{
        type:String,
        required: [true, "skill is required"]
    },
    severity:{
        type: String,
        enum: ["low", "medium", "high"],
        required:[true, "Severity is required"]
    },
    type: {
        type: String,
        required: [true, "Type is required"]
    }


},{_id: false})

const preparationPlanSchema = new mongoose.Schema({
    day:{
         type:Number,
          required: [true, "Day is required"]
    },
    focus:{
        type: String,
        required: [true, "Focus is required"]
    },
    tasks:[{
        type: String,
        required:[true,"Task is required"]
    }],
    resources:[{
        title:{type: String, required: true},
        url:{type: String, required: true}
    }]
},{_id: false})
const interviewReportSchema = new mongoose.Schema({
    jobTitle:{
        type: String,
        required: [true, "job title is required"]
    },
    jobDescription:{
        type: String,
        required: [true, "job description is required"]
    },
    resume:{
        type:String
    },
    selfDescription:{
        type: String
    },
    matchScore:{
        type:Number,
        min:0,
        max:100,
    },
    technicalQuestions: [technicalQuestionSchema],
    behavioralQuestions: [behavioralQuestionSchema],
    skillGap: [skillGapSchema],
    preparationPlan: [preparationPlanSchema],
    user :{
        type: mongoose.Schema.Types.ObjectId,
        ref: "users"
    }

}, {timestamps: true})

export const interviewReportModel = mongoose.model("InterviewReport", interviewReportSchema)
