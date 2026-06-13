import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance.js";

const emptyProfile = {
  rollNumber: "",
  branch: "",
  department: "",
  graduationYear: "",
  cgpa: "",
  backlogs: 0,
  skills: "",
  github: "",
  linkedin: "",
  resumeUrl: "",
};

const Profile = () => {
  const [profile, setProfile] = useState(emptyProfile);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [resumeFile, setResumeFile] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await axiosInstance.get("/profile/me");
        setProfile({
          rollNumber: data.profile?.rollNumber || "",
          branch: data.profile?.branch || "",
          department: data.profile?.department || "",
          graduationYear: data.profile?.graduationYear || "",
          cgpa: data.profile?.cgpa || "",
          backlogs: data.profile?.backlogs ?? 0,
          skills: data.profile?.skills?.join(", ") || "",
          github: data.profile?.github || "",
          linkedin: data.profile?.linkedin || "",
          resumeUrl: data.profile?.resumeUrl || "",
        });
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (event) => {
    setProfile((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("");

    try {
      const { data } = await axiosInstance.put("/profile/student", {
        rollNumber: profile.rollNumber,
        branch: profile.branch,
        department: profile.department,
        graduationYear: profile.graduationYear,
        cgpa: profile.cgpa,
        backlogs: profile.backlogs,
        skills: profile.skills,
      });
      setProfile((current) => ({
        ...current,
        resumeUrl: data.profile.resumeUrl || current.resumeUrl,
      }));
      setStatus("Profile updated");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to update profile");
    }
  };

  const handleLinksSave = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("");

    try {
      await axiosInstance.put("/profile/student/links", {
        github: profile.github,
        linkedin: profile.linkedin,
      });
      setStatus("Links updated");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to update links");
    }
  };

  const handleResumeUpload = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("");

    if (!resumeFile) {
      setError("Choose a resume file first");
      return;
    }

    const formData = new FormData();
    formData.append("resume", resumeFile);

    try {
      const { data } = await axiosInstance.post("/profile/student/resume", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setProfile((current) => ({
        ...current,
        resumeUrl: data.resumeUrl,
      }));
      setResumeFile(null);
      setStatus("Resume uploaded");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to upload resume");
    }
  };

  if (loading) {
    return <div className="surface wide-surface">Loading profile...</div>;
  }

  return (
    <section className="surface wide-surface">
      <p className="eyebrow">Student Profile</p>
      <h1>Placement Portfolio</h1>
      <p>Keep this profile aligned with what recruiters and TPOs will eventually verify on TalentBridge.</p>
        {error ? <p className="form-error">{error}</p> : null}
        {status ? <p className="form-success">{status}</p> : null}

        <form className="auth-form profile-grid" onSubmit={handleProfileSave}>
          <label>
            Roll Number
            <input name="rollNumber" onChange={handleChange} type="text" value={profile.rollNumber} />
          </label>
          <label>
            Branch
            <input name="branch" onChange={handleChange} type="text" value={profile.branch} />
          </label>
          <label>
            Department
            <input name="department" onChange={handleChange} type="text" value={profile.department} />
          </label>
          <label>
            Graduation Year
            <input
              name="graduationYear"
              onChange={handleChange}
              type="number"
              value={profile.graduationYear}
            />
          </label>
          <label>
            CGPA
            <input name="cgpa" onChange={handleChange} step="0.01" type="number" value={profile.cgpa} />
          </label>
          <label>
            Backlogs
            <input name="backlogs" onChange={handleChange} type="number" value={profile.backlogs} />
          </label>
          <label className="span-2">
            Skills
            <input
              name="skills"
              onChange={handleChange}
              placeholder="React, Node.js, MongoDB"
              type="text"
              value={profile.skills}
            />
          </label>
          <button className="span-2" type="submit">
            Save profile
          </button>
        </form>

        <form className="auth-form profile-grid" onSubmit={handleLinksSave}>
          <label className="span-2">
            GitHub URL
            <input name="github" onChange={handleChange} type="url" value={profile.github} />
          </label>
          <label className="span-2">
            LinkedIn URL
            <input name="linkedin" onChange={handleChange} type="url" value={profile.linkedin} />
          </label>
          <button className="span-2" type="submit">
            Save links
          </button>
        </form>

        <form className="auth-form profile-grid" onSubmit={handleResumeUpload}>
          <label className="span-2">
            Resume
            <input
              accept=".pdf,.doc,.docx"
              onChange={(event) => setResumeFile(event.target.files?.[0] || null)}
              type="file"
            />
          </label>
          <button className="span-2" type="submit">
            Upload resume
          </button>
        </form>

        {profile.resumeUrl ? (
          <p>
            Resume on file:{" "}
            <a
              href={`${import.meta.env.VITE_SERVER_URL || "http://localhost:5000"}${profile.resumeUrl}`}
              rel="noreferrer"
              target="_blank"
            >
              View uploaded resume
            </a>
          </p>
        ) : null}
    </section>
  );
};

export default Profile;
