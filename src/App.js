import React, {useState} from "react";
import config from "./config";
import "./App.css";

export default function App() {
    const [service, setService] = useState("publisher-report-fetcher");
    const [env, setEnv] = useState("prod"); // new state for environment
    const [result, setResult] = useState("");
    const [activeTab, setActiveTab] = useState("Cost Analysis");

    const services = [
        "publisher-report-fetcher",
        "product-downloader",
        "mcdownload",
    ];

    const handleCostAnalysis = async () => {
        setActiveTab("Cost Analysis");
        try {
            const res = await fetch(
                `${config.API_BASE}/q/cost-analysis/${env}/${service}`,
                {
                    method: "GET",
                    headers: {"Content-Type": "application/json"},
                }
            );
            const text = await res.text();
            let data;
            try {
                data = JSON.parse(text);
            } catch {
                setResult(text);
                return;
            }
            // Place only stdout in the textarea
            if (data && data.stdout !== undefined) {
                setResult(data.stdout);
            } else {
                setResult("No stdout found in response");
            }
        } catch (err) {
            setResult("Error: " + err.message);
        }
    };

    const handleLogsAnalysis = async () => {
        setActiveTab("Logs Analysis");
        try {
            const res = await fetch(
                `${config.API_BASE}/q/log-analysis/${env}/${service}`,
                {
                    method: "GET",
                    headers: {"Content-Type": "application/json"},
                }
            );

            const text = await res.text();
            let data;
            try {
                data = JSON.parse(text);
            } catch {
                setResult(text);
                return;
            }
            // Place only stdout in the textarea
            if (data && data.stdout !== undefined) {
                setResult(data.stdout);
            } else {
                setResult("No stdout found in response");
            }
        } catch (err) {
            setResult("Error: " + err.message);
        }
    };

    return (
        <div className="container">
            {/* Service Card */}
            <div className="card">
                <h2>⚡ Select Service</h2>
                <select
                    className="select"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                >
                    {services.map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                </select>
                <div className="selected-box">Selected: {service}</div>
            </div>

            {/* Column 2 - Environment */}
            <div className="card">
                <h2 className="card-title">🌍 Environment</h2>
                <div className="radio-group">
                    <label className="radio">
                        <input
                            type="radio"
                            value="prod"
                            checked={env === "prod"}
                            onChange={(e) => setEnv(e.target.value)}
                        />
                        Prod
                    </label>
                    <label className="radio">
                        <input
                            type="radio"
                            value="stg"
                            checked={env === "stg"}
                            onChange={(e) => setEnv(e.target.value)}
                        />
                        Stg
                    </label>
                </div>
            </div>

            {/* Actions Card */}
            <div className="card">
                <h2>📈 Actions</h2>
                <button className="button button-cost" onClick={handleCostAnalysis}>
                    Cost Analysis
                </button>
                <button className="button button-logs" onClick={handleLogsAnalysis}>
                    Logs Analysis
                </button>
                <p className="endpoint">Endpoint: test-artem.free.beeceptor.com</p>
            </div>

            {/* Results Card */}
            <div className="card">
                <h2>
                    📄 Results
                    <span
                        style={{
                            marginLeft: "10px",
                            fontSize: "13px",
                            fontWeight: "600",
                            background: "#f3f4f6",
                            padding: "4px 10px",
                            borderRadius: "20px",
                            border: "1px solid #ddd",
                        }}
                    >
            {activeTab}
          </span>
                </h2>
                <textarea className="textarea" readOnly value={result}/>
                <div className="footer">
                    Last updated: {new Date().toLocaleString()}
                </div>
            </div>
        </div>
    );
}

