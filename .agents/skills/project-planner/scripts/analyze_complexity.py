import sys
import json

def analyze_complexity(blueprint_path):
    try:
        with open(blueprint_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        task_count: int = 0
        total_weeks: float = 0.0
        
        for phase in data.get('phases', []):
            tasks = phase.get('tasks', [])
            task_count += len(tasks)
            for task in tasks:
                duration: str = task.get('duration', '0 weeks')
                if 'week' in duration:
                    total_weeks += float(duration.split()[0])
                elif 'day' in duration:
                    total_weeks += float(duration.split()[0]) / 5.0
        
        print(f"Project: {data.get('project_name', 'N/A')}")
        print(f"Total Tasks: {task_count}")
        print(f"Estimated Duration: {total_weeks:.1f} weeks")
        print(f"Complexity Score: {float(task_count) * total_weeks:.1f} (Arbitrary Units)")  # type: ignore
        
    except Exception as e:
        print(f"Error analyzing complexity: {e}")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        analyze_complexity(sys.argv[1])
    else:
        print("Usage: python analyze_complexity.py <blueprint.json>")
