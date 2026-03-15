declare module "../logic/ats-engine" {
    import { ResumeFormData, BackendResumeResponse } from "../types";
    const ResumeEngine: {
        run: (data: ResumeFormData) => BackendResumeResponse;
    };
    export default ResumeEngine;
}
