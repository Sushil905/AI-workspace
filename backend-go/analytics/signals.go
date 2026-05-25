package analytics

type Signal struct {
	Name  string
	Score float64
}

func RankSignals(signals []Signal) []Signal {
	for i := 0; i < len(signals); i++ {
		for j := i + 1; j < len(signals); j++ {
			if signals[j].Score > signals[i].Score {
				signals[i], signals[j] = signals[j], signals[i]
			}
		}
	}
	return signals
}

