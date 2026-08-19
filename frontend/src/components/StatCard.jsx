const StatCard = ({ title, value, icon }) => {
  return (
    <div className="stat-card">

      <div className="stat-card-content">

        <p className="stat-title">
          {title}
        </p>

        <h2>
          {value}
        </h2>

      </div>

      <div className="stat-icon">
        {icon}
      </div>

    </div>
  );
};

export default StatCard;