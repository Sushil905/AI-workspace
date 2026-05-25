package services

import "genai-workspace/backend-go/analytics"

func BuildRiskSignals() []analytics.Signal {
	return []analytics.Signal{
		{Name: "Support escalation", Score: 0.88},
		{Name: "Product usage drop", Score: 0.81},
		{Name: "Late renewal activity", Score: 0.74},
	}
}

