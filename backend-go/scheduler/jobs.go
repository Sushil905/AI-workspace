package scheduler

type InsightJob struct {
	Name string
	Cron string
}

func NewInsightJob(name string, cron string) InsightJob {
	return InsightJob{Name: name, Cron: cron}
}

