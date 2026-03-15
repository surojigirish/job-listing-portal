import { useEffect, useState } from "react";
import api from "../services/api";

function Jobs() {

  const [jobs, setJobs] = useState([]);

  useEffect(() => {

    api.get("/jobs")
      .then(res => {
        const jobsData = res.data.jobs || res.data; // Handle both paginated and non-paginated responses
        setJobs(jobsData);
      })
      .catch(err => console.log(err));

  }, []);

  return (

    <div>

      <h2>Available Jobs</h2>

      {jobs.length === 0 ? (
        <p>No Jobs Found</p>
      ) : (

        jobs.map(job => (

          <div key={job._id} style={{border:"1px solid gray", padding:"10px", margin:"10px"}}>

            <h3>{job.title}</h3>
            <p>Company: {job.company}</p>
            <p>Location: {job.location}</p>
            <p>Salary: {job.salary}</p>

          </div>

        ))

      )}

    </div>

  );
}

export default Jobs;