import { useEffect, useState } from "react";
import MetricCard from "../components/MetricCard.jsx";
import SectionCard from "../components/SectionCard.jsx";
import axiosInstance from "../api/axiosInstance.js";

const TPODashboard = () => {
  const [overview, setOverview] = useState(null);
  const [readiness, setReadiness] = useState({});
  const [assessments, setAssessments] = useState([]);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [overviewResponse, readinessResponse, assessmentResponse, departmentResponse] =
          await Promise.all([
            axiosInstance.get("/dashboard/tpo/overview"),
            axiosInstance.get("/dashboard/tpo/readiness"),
            axiosInstance.get("/dashboard/tpo/assessments"),
            axiosInstance.get("/dashboard/tpo/departments"),
          ]);

        setOverview(overviewResponse.data);
        setReadiness(readinessResponse.data.distribution || {});
        setAssessments(assessmentResponse.data.assessments || []);
        setDepartments(departmentResponse.data.departments || []);
      } catch (_error) {
        setOverview(null);
      }
    };

    load();
  }, []);

  return (
    <div className="stack">
      <SectionCard subtitle="Placement Command Center" title="TPO Dashboard" wide>
        <div className="metrics-grid">
          <MetricCard label="Total Students" value={overview?.totalStudents ?? "--"} />
          <MetricCard label="Active Students" value={overview?.activeStudents ?? "--"} />
          <MetricCard label="Average Readiness" value={overview?.averageReadiness ?? "--"} />
          <MetricCard label="Total Batches" value={overview?.totalBatches ?? "--"} />
        </div>
      </SectionCard>

      <SectionCard subtitle="Distribution" title="Readiness Buckets" wide>
        <div className="metrics-grid">
          {Object.entries(readiness).map(([bucket, value]) => (
            <MetricCard key={bucket} label={bucket} value={value} />
          ))}
        </div>
      </SectionCard>

      <SectionCard subtitle="Participation" title="Assessments" wide>
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Assessment</th>
                <th>Category</th>
                <th>Attempts</th>
                <th>Avg Score</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((assessment) => (
                <tr key={assessment.id}>
                  <td>{assessment.title}</td>
                  <td>{assessment.category}</td>
                  <td>{assessment.attempts}</td>
                  <td>
                    {assessment.averageScore} / {assessment.totalMarks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard subtitle="Departments" title="Performance Comparison" wide>
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th>Students</th>
                <th>Avg Readiness</th>
                <th>Avg Points</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((department) => (
                <tr key={department.department}>
                  <td>{department.department}</td>
                  <td>{department.studentCount}</td>
                  <td>{department.averageReadiness}</td>
                  <td>{department.averagePoints}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
};

export default TPODashboard;
