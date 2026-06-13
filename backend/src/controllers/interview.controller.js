import { asyncHandler } from "../utils/AsyncHandler.js";
import {PDFParse} from "pdf-parse";
import path from "path";
import { fileURLToPath } from "url";
import {generateAiInterviewReport, generateResumePdf} from "../services/ai.service.js";
import {interviewReportModel} from "../models/interviewReport.model.js"
import userModel from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STANDARD_FONT_URL = `file://${path.resolve(__dirname, "../../node_modules/pdfjs-dist/standard_fonts").replace(/\\/g, "/")}/`;

const getAuthenticatedUserId = (req) => {
    const userId = req.user?.id || req.user?._id;

    if (!userId) {
        throw new ApiError(401, "User not authenticated");
    }

    return userId;
};

export const generateInterviewReportController =asyncHandler(async (req, res) =>{
     if (!req.file) {
        throw new ApiError(400, "Resume PDF is required");
     }

     const pdfData = new Uint8Array(req.file.buffer);
     const originalWarn = console.warn;
     console.warn = () => {};
     const pdfParser = new PDFParse({
       data: pdfData,
       standardFontDataUrl: STANDARD_FONT_URL,
     });
     const resumeContent = await pdfParser.getText();
     console.warn = originalWarn;
     

     const {selfDescription,jobDescription,jobTitle} = req.body

     if (!jobTitle || !jobDescription || !selfDescription) {
        throw new ApiError(400, "Job title, job description, and self description are required");
     }

     const interviewReportByAi = await generateAiInterviewReport({
        jobTitle,
        resume : resumeContent.text,
        selfDescription,
        jobDescription
     });
     const userId = getAuthenticatedUserId(req);
     const interviewReport = await interviewReportModel.create({
          user: userId,
          jobTitle,
            jobDescription,
        resume: resumeContent.text,
        selfDescription,
        ...interviewReportByAi,
       
     });

     await userModel.findByIdAndUpdate(userId, { $inc: { usageCount: 1 } });

     res.status(201).json(
        new ApiResponse(201, interviewReport, "Interview report generated successfully")
     );

})

export const getInterviewReportByIdController = asyncHandler(async (req, res) =>{
    const {interviewId} = req.params
    const userId = getAuthenticatedUserId(req);

    const interviewReport = await interviewReportModel.findOne({
        _id: interviewId,
        user: userId
    });

    if(!interviewReport){
        throw new ApiError(404, "Interview report not found");
    }

    res.status(200).json(
        new ApiResponse(200, interviewReport, "Interview report fetched successfully")
    );
})

export const getAllInterviewReportController = asyncHandler(async (req, res) =>{
    const userId = getAuthenticatedUserId(req);

    const interviewReports = await interviewReportModel.find({
        user: userId
    }).sort({ createdAt: -1 }).select("-__v -user -resume -jobDescription -selfDescription -technicalQuestions -behavioralQuestions -skillGap -preparationPlan");

    if(!interviewReports || interviewReports.length === 0){
        throw new ApiError(404, "No interview reports found for this user");
    }

    res.status(200).json(
        new ApiResponse(200, interviewReports, "Interview reports fetched successfully")
    );
})

export const deleteInterviewReportController = asyncHandler(async (req, res) => {
    const { interviewId } = req.params;
    const userId = getAuthenticatedUserId(req);

    const deletedInterviewReport = await interviewReportModel.findOneAndDelete({
        _id: interviewId,
        user: userId,
    });

    if (!deletedInterviewReport) {
        throw new ApiError(404, "Interview report not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            { _id: deletedInterviewReport._id },
            "Interview report deleted successfully"
        )
    );
})

export const generateResumePdfController = asyncHandler(async(req,res) =>{
const {interviewReportId} = req.params
const userId = getAuthenticatedUserId(req);

const interviewReport = await interviewReportModel.findOne({
    _id: interviewReportId,
    user: userId,
});

if(!interviewReport){
    throw new ApiError(404, "Interview report not found");
}

const {resume,jobDescription,selfDescription,jobTitle} = interviewReport

const pdfBuffer = await generateResumePdf({
    jobTitle,
    resume,
    selfDescription,
    jobDescription
});

res.setHeader("Content-Type", "application/pdf");
res.setHeader("Content-Disposition", `attachment; filename=resume_${interviewReportId}.pdf`);
res.send(pdfBuffer);

})
