import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Data Analyst Intern</h4>
                <h5>Global Prime Healthcare Pvt. Ltd., Jaipur, India</h5>
              </div>
              <h3>2025</h3>
            </div>
            <p>
              Assessed 10K+ healthcare records using Python to uncover operational trends. Created Power BI dashboards tracking 8–10 KPIs, reducing manual reporting effort by 30%. Achieved 95%+ data reliability across analytical outputs.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>B.Tech in Computer Science and Engineering (AI & ML)</h4>
                <h5>Vellore Institute of Technology (VIT)</h5>
              </div>
              <h3>2022</h3>
            </div>
            <p>
              Currently pursuing a Bachelor of Technology in Computer Science and Engineering with a specialization in Artificial Intelligence and Machine Learning.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
