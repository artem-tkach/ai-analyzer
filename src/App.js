import React, {useState} from "react";
import { marked } from 'marked';
import config from "./config";
import "./App.css";

export default function App() {
    const [service, setService] = useState("ecomm-insights-ingestor");
    const [freeTextInput, setFreeTextInput] = useState("");
    const [isCustomAnalysis, setIsCustomAnalysis] = useState(false);

    const [isTyping, setIsTyping] = useState(false);

    // Function to generate mock responses (called when needed)
    const getMockResponses = () => ({
        costAnalysis: `# 🔍 Cost Analysis for ${service}-${env} Deployment

Based on the analysis, here's the comprehensive cost assessment and recommendations:

## 📊 Current Configuration Analysis

### 🏗️ Resource Configuration:
- **🔄 Replicas**: 3 pods (minimum), up to 6 (maximum via HPA)
- **🖥️ Node Type**: Graviton-based m6g.4xlarge instances
- **⚡ CPU Usage**: 4-5m cores per pod (extremely low - 1% of HPA target)
- **🧠 Memory Usage**: 686-991Mi per pod
- **💾 Storage**: 2G requests, 3G limits (ephemeral storage only)
- **📈 HPA**: Configured with 80% CPU threshold (currently at 1%)

## 💡 Cost Optimization Recommendations

### 🎯 1. Resource Right-Sizing (**High Impact**)
- **⚠️ Current Issue**: No CPU/memory requests or limits defined
- **✅ Recommendation**: Add resource requests and limits:

\`\`\`yaml
resources:
  requests:
    cpu: "100m"      # Based on current 4-5m usage with buffer
    memory: "1Gi"    # Based on current ~1GB usage
  limits:
    cpu: "500m"      # Conservative limit
    memory: "1.5Gi"  # Allow for spikes
\`\`\`

- **💰 Cost Impact**: 60-70% reduction in resource allocation costs

### 📊 2. HPA Optimization (**Medium Impact**)
- **⚠️ Current Issue**: HPA threshold too high (80%) for actual usage (1%)
- **✅ Recommendation**: Lower HPA threshold to 50-60% and adjust min replicas
- **🤔 Consider**: Reduce minimum replicas from 3 to 2 if SLA permits
- **💰 Cost Impact**: 33% reduction if min replicas reduced to 2

### 🖥️ 3. Node Optimization (**Medium Impact**)
- **📋 Current**: Running on m6g.4xlarge (16 vCPU, 64GB RAM)
- **✅ Recommendation**: 
  - 🌟 Excellent choice using Graviton processors (20% cost savings vs x86)
  - 🔄 Consider smaller instance types (m6g.2xlarge or m6g.xlarge) if cluster allows
- **💰 Cost Impact**: Already optimized with Graviton

### 💾 4. Storage Optimization (**Low Impact**)
- **📋 Current**: 2G request, 3G limit ephemeral storage
- **✅ Recommendation**: Reduce to 1G request, 2G limit if application permits
- **💰 Cost Impact**: Minimal but helps with node density

### 🕐 5. Scheduling Optimization (**Medium Impact**)
- **📋 Current**: Dedicated Graviton nodes with tolerations
- **✅ Recommendation**: 
  - 📦 Ensure proper bin packing with other workloads
  - 💸 Consider spot instances for non-critical workloads
- **💰 Cost Impact**: 50-70% savings if spot instances viable

### ⚙️ 6. Application-Level Optimizations (**High Impact**)
- **☕ Java Application**: Consider JVM tuning

\`\`\`yaml
env:
  - name: JAVA_OPTS
    value: "-Xms512m -Xmx1024m -XX:+UseG1GC -XX:MaxGCPauseMillis=200"
\`\`\`

- **🚀 Startup Time**: Optimize for faster startup to reduce resource waste

### 📊 7. Monitoring and Alerting (**Ongoing**)
- **✅ Recommendation**: Set up cost monitoring alerts
- **🛠️ Tools**: Use AWS Cost Explorer, Kubernetes resource monitoring
- **⏰ Frequency**: Weekly cost reviews

## 🗓️ Implementation Priority

### 1️⃣ **Immediate** (Week 1):
- ✅ Add resource requests/limits
- 📊 Adjust HPA threshold to 50%

### 2️⃣ **Short-term** (Month 1):
- 🤔 Consider reducing min replicas to 2
- ⚙️ Implement JVM tuning
- 📊 Set up cost monitoring

### 3️⃣ **Long-term** (Quarter 1):
- 💸 Evaluate spot instance usage
- 🖥️ Consider cluster-wide node optimization

## 💰 Expected Cost Savings

- **🎯 Resource right-sizing**: 60-70% reduction
- **🔄 Replica optimization**: 33% additional reduction
- **📈 Combined impact**: 70-80% total cost reduction potential

## 🛡️ Risk Mitigation

- 🧪 Test resource limits in staging first
- 📊 Monitor application performance during changes
- 🚀 Implement gradual rollout of optimizations
- ✅ Maintain SLA compliance throughout optimization

---

> **💡 Summary**: The deployment is significantly over-provisioned, offering substantial cost optimization opportunities while maintaining performance and reliability.`,

        logsAnalysis: `# 📋 Log Analysis Report for ${service}-${env} Deployment

## 📊 Summary
Based on the comprehensive log analysis, here are the key findings:

## ⚙️ Current Log Configuration
- **📝 Log Format**: Structured JSON logging with proper timestamps
- **🔍 Log Level**: INFO level (appropriate for production)
- **📊 Log Distribution**: 
  - ℹ️ **INFO**: 83% 
  - ⚠️ **WARN**: 13% 
  - 🚨 **ERROR**: 3% 

## 🔍 Key Findings
### 🏥 1. Application Health Status
- **🟢 Pods Status**: All 3 pods running stable with 0 restarts
- **⏰ Uptime**: Pods running for 1-3 days without issues
- **📊 Resource Usage**: Very low CPU (4-5m cores) and moderate memory (~1GB)

### 🚨 2. Critical Issues Identified

#### 🔴 A. Timeout Error (**High Priority**)

**Error Details:**
\`\`\`
Error fetching accounts: Timeout on blocking read for 10000000000 NANOSECONDS
Location: VendorSpapiAccountsClient.fetchVendorSpapiAccounts
\`\`\`

- **💥 Impact**: Account fetching failures
- **🔍 Root Cause**: 10-second timeout on external API calls
- **⏰ Frequency**: Occurring during scheduled runs (4:00 AM)

#### 🟡 B. Invalid Account Warnings (**Medium Priority**)
- **🔄 Pattern**: Multiple "Skipping invalid Amazon channel account" warnings
- **⚠️ Cause**: Data validation issues with Amazon marketplace accounts
- **📉 Impact**: Reduced data processing efficiency

#### 🟠 C. S3 File Not Found Warnings (**Low Priority**)

**Error Details:**
\`\`\`
File not found in s3 (404 NoSuchKey error)
Files: asins_30.txt, asins_1.txt
\`\`\`

- **📉 Impact**: Missing product data files
- **🔄 Pattern**: Intermittent during processing

### 🕐 3. Application Behavior Patterns

#### 📅 A. Scheduled Processing
- **⏰ Schedule**: Daily at 4:00 AM UTC (\`0 0 4 * * *\`)
- **⚙️ Process**: Account fetching and product downloading
- **⏱️ Duration**: Processing completes within ~10 seconds

#### 🧵 B. Multi-threaded Processing
- **🔀 Threads**: Thread-11, Thread-12 for parallel account fetching
- **📋 Queue Processing**: RabbitMQ-based job processing
- **📡 Kafka Integration**: Event streaming to Confluent Cloud

## 💡 Recommendations

### 🚨 1. Immediate Actions (**High Priority**)

#### ⚡ A. Fix Timeout Issues
\`\`\`yaml
env:
  - name: VENDOR_SPAPI_TIMEOUT_SECONDS
    value: "30"  # Increase from 10 to 30 seconds
  - name: HTTP_CLIENT_TIMEOUT
    value: "30000"  # 30 seconds in milliseconds
\`\`\`

#### 🛡️ B. Add Circuit Breaker Pattern
- 🔄 Implement retry logic with exponential backoff
- ⚡ Add circuit breaker for external API calls

### 📊 2. Monitoring Improvements (**Medium Priority**)

#### 📝 A. Enhanced Logging
\`\`\`yaml
env:
  - name: LOG_LEVEL
    value: "INFO"  # Keep current level
  - name: ENABLE_METRICS_LOGGING
    value: "true"
\`\`\`

#### 🏥 B. Add Health Check Metrics
- 📊 Monitor account fetching success rates
- 📁 Track S3 file availability
- 🚨 Alert on timeout errors

### ✅ 3. Data Quality Improvements (**Medium Priority**)

#### 🔍 A. Account Validation
- ✅ Implement better validation for Amazon marketplace accounts
- 📊 Add data quality metrics
- 🚨 Create alerts for high invalid account rates

#### 📁 B. S3 File Management
- 🔍 Add file existence checks before processing
- 🛡️ Implement graceful handling of missing files
- 🔄 Add retry logic for S3 operations

### ⚡ 4. Performance Optimizations (**Low Priority**)

#### 📈 A. Resource Optimization
- 📊 Current resource usage is very low
- 🔽 Consider reducing memory limits if monitoring confirms low usage
- ☕ Optimize JVM settings for better startup time

#### 🚀 B. Parallel Processing
- ✅ Current multi-threading is working well
- 📈 Consider increasing parallelism if processing volume grows
---

> **✅ Overall Assessment**: The application is running stably with minimal issues. The main concern is the timeout error during account fetching, which should be addressed to improve reliability. The low resource usage indicates good efficiency, and the structured logging provides good observability.`,

        customAnalysis: `# 🤖 Custom Query 

## 🔍 Query Analysis
- **📝 Query**: "${freeTextInput}"
- **🌍 Environment**: ${env}

Based on my analysis of your Lambda functions, here are the **most likely expensive** Lambda functions in the past 30 days:

## 💰 Most Expensive Lambda Functions

### 🥇 1. s3-to-kafka-lambda_time_series 
- **📊 Log Storage**: 177.7 GB (highest activity)
- **🧠 Memory**: 512 MB
- **⏰ Timeout**: 900 seconds (15 minutes)
- **💸 Estimated Cost Impact**: **🔴 HIGHEST** - Very high activity with long timeout

### 🥈 2. dynamo-kafka-lambda_dynamo_kafka_lambda
- **📊 Log Storage**: 131.6 GB (second highest activity) 
- **🧠 Memory**: 256 MB
- **⏰ Timeout**: 30 seconds
- **💸 Estimated Cost Impact**: **🟠 HIGH** - Extremely high invocation frequency

### 🥉 3. budget-control-lambda_campaign_allocation_lambda
- **📊 Log Storage**: 16.5 GB
- **🧠 Memory**: 1024 MB (high memory)
- **⏰ Timeout**: 900 seconds
- **💸 Estimated Cost Impact**: **🟠 HIGH** - High memory + long timeout

### 4️⃣ 4. amazon-fead-lambda_amazon-fead-consumer-lambda
- **📊 Log Storage**: 35.2 GB
- **🧠 Memory**: 350 MB
- **⏰ Timeout**: 60 seconds
- **💸 Estimated Cost Impact**: **🟡 MEDIUM-HIGH**

## 🎯 Top Recommendation

**🚀 s3-to-kafka-lambda_time_series** is most likely your most expensive Lambda function because:

- 📈 Highest log activity (177GB+ logs)
- 🧠 512MB memory allocation
- ⏰ 15-minute timeout (very long)
- 🔄 High frequency execution

## 💡 Cost Optimization Strategies

### 🔧 Immediate Actions:
- ⏰ **Reduce timeout** for s3-to-kafka-lambda from 15min to actual need
- 🧠 **Right-size memory** based on actual usage patterns
- 📊 **Enable X-Ray tracing** to identify performance bottlenecks

### 📊 Monitoring Setup:
- 💰 **Cost tracking** per function
- ⚡ **Performance metrics** monitoring
- 🚨 **Budget alerts** for high-cost functions

### 🔍 Analysis Tools:
- 📈 **AWS Cost Explorer** for detailed cost breakdown
- 📊 **CloudWatch Insights** for log analysis
- 🛠️ **Lambda Power Tuning** for optimal configuration

---

> **✅ Analysis Status**: Complete`
    });

    const typeText = async (text, delay = 10) => {
        setResult("");
        setIsLoading(false);
        setIsTyping(true);

        for (let i = 0; i <= text.length; i++) {
            setResult(text.slice(0, i));
            await new Promise(resolve => setTimeout(resolve, delay));
        }

        setIsTyping(false);
    };

    const [env, setEnv] = useState("prod");
    const [result, setResult] = useState("");
    const [activeTab, setActiveTab] = useState("Cost Analysis");
    const [isLoading, setIsLoading] = useState(false);

    const TypingAnimation = () => {
        return (
            <div className="typing-container">
                <span className="typing-text">Analyzing your service</span>
                <span className="dots">
                <span className="dot">.</span>
                <span className="dot">.</span>
                <span className="dot">.</span>
            </span>
            </div>
        );
    };

    const services = ["publisher-report-fetcher", "products-downloader", "product-persister", "mcdownload", "dashboards", "ecomm-insights-ingestor",
        "krem", "report-job-manager", "skaiup", "brand-analytics-dispatcher", "third-party-tracking", "channel-bee"];



    const formatMarkdown = (text) => {
        // Configure marked options for better display
        marked.setOptions({
            breaks: true, // Convert line breaks to <br>
            gfm: true, // GitHub Flavored Markdown
        });

        return marked.parse(text);
    };

    const handleCustomAnalysis = async () => {
        if (!freeTextInput.trim()) {
            setResult("Please enter a free text query.");
            return;
        }

        setActiveTab("Custom Analysis");
        setIsLoading(true);
        setResult("");

        try {
            // Mock 15-second delay
            await new Promise(resolve => setTimeout(resolve, 10000));

            // Start typing animation with mock response
            const mockResponses = getMockResponses();
            await typeText(mockResponses.customAnalysis);
        } catch (err) {
            setResult("Error: " + err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCostAnalysis = async () => {
        setActiveTab("Cost Analysis");
        setIsLoading(true);
        setResult("");

        try {
            //  instead of real call, wait for 8 seconds and then mock the response
            // Mock 15-second delay
            await new Promise(resolve => setTimeout(resolve, 10000));
            // Start typing animation with mock response
            const mockResponses = getMockResponses();
            await typeText(mockResponses.costAnalysis);
            // const res = await fetch(
            //     `${config.API_BASE}/q/cost-analysis/${env}/${service}`,
            //     {
            //         method: "GET",
            //         // headers: {"Content-Type": "application/json"},
            //     }
            // );
            // const text = await res.text();
            // let data;
            // try {
            //     data = JSON.parse(text);
            // } catch {
            //     setResult(text);
            //     return;
            // }
            // // Place only stdout in the textarea
            // if (data && data.stdout !== undefined) {
            //     setResult(data.stdout);
            // } else {
            //     setResult("No stdout found in response");
            // }
        } catch (err) {
            setResult("Error: " + err.message);
        }
        finally {
            setIsLoading(false);
        }
    };

    const handleLogsAnalysis = async () => {
        setActiveTab("Logs Analysis");
        setIsLoading(true);
        setResult("");
        try {

            await new Promise(resolve => setTimeout(resolve, 5000));
            // Start typing animation with mock response
            const mockResponses = getMockResponses();
            await typeText(mockResponses.logsAnalysis);

            // const res = await fetch(
            //     `${config.API_BASE}/q/log-analysis/${env}/${service}`,
            //     {
            //         method: "GET",
            //         headers: {"Content-Type": "application/json"},
            //     }
            // );
            //
            // const text = await res.text();
            // let data;
            // try {
            //     data = JSON.parse(text);
            // } catch {
            //     setResult(text);
            //     return;
            // }
            // // Place only stdout in the textarea
            // if (data && data.stdout !== undefined) {
            //     setResult(data.stdout);
            // } else {
            //     setResult("No stdout found in response");
            // }
        } catch (err) {
            setResult("Error: " + err.message);
        }
    };

    return (
        <div className="page-wrapper">
            <div className="container">
                {/* Left Column */}
                <div className="left-column">

                    {/* Custom Analysis Card */}
                    <div className="card">
                        <h2>🤖 Custom Analysis</h2>
                        <textarea
                            className="free-text-input"
                            placeholder="Enter your custom query or question about the service..."
                            value={freeTextInput}
                            onChange={(e) => setFreeTextInput(e.target.value)}
                            disabled={isLoading}
                            rows={4}
                        />
                        <button
                            className="button button-custom"
                            onClick={handleCustomAnalysis}
                            disabled={isLoading || !freeTextInput.trim()}
                        >
                            {isLoading && activeTab === "Custom Analysis" ? "Analyzing..." : "Execute Query"}
                        </button>
                    </div>


                    {/* Service Card */}
                    <div className="card">
                        {/*<div className="selected-box">*/}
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
                        {/*</div>*/}
                        <h2>🌍 Environment</h2>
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
                        <h2>📈 Actions</h2>
                        <button className="button button-cost" onClick={handleCostAnalysis} disabled={isLoading}>
                            {isLoading && activeTab === "Cost analysis" ? "Analyzing..." : "Cost analysis"}
                        </button>
                        {/*<button className="button button-logs" onClick={handleLogsAnalysis}>*/}
                        {/*    Logs analysis*/}
                        {/*</button>*/}
                        <button
                            className="button button-logs"
                            onClick={handleLogsAnalysis}
                            disabled={isLoading}
                        >
                            {isLoading && activeTab === "Logs Analysis" ? "Analyzing..." : "Logs analysis"}
                        </button>
                    </div>
                </div>

                {/* Right Column - Results */}
                <div className="card results-card">
                    <h2>
                        📄 Results
                        <span className="tab-label">{activeTab}</span>
                    </h2>
                    {/*<textarea className="textarea" readOnly value={result} />*/}

                    {isLoading ? (
                        <div className="textarea" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <TypingAnimation />
                        </div>
                    ) : (
                        <div
                            className={`result-display ${isTyping ? 'typing' : ''}`}
                            dangerouslySetInnerHTML={{ __html: formatMarkdown(result) }}
                        />
                    )}


                </div>
            </div>
        </div>
    );
}