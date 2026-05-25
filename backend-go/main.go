package main

import (
	"fmt"
	"genai-workspace/backend-go/scheduler"
)

func main() {
	job := scheduler.NewInsightJob("daily-risk-scan", "0 8 * * *")
	fmt.Println("Go analytics service ready:", job.Name, job.Cron)
}

