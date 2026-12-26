type Activity = { title: string; estimate_minutes: number; required: boolean };

export function sessionPacing(tasks: Activity[], minutes: number) {
  const required = tasks.filter(task => task.required);
  const total = required.reduce((sum, task) => sum + task.estimate_minutes, 0);
  if (!total) return 'Required activities complete. You can finish this lesson.';
  if (total <= minutes) return `About ${total} min of required work fits your ${minutes} min session.`;
  let spent = 0;
  let last = '';
  for (const task of required) {
    if (spent + task.estimate_minutes > minutes) break;
    last = task.title;
    spent += task.estimate_minutes;
  }
  const checkpoint = last
    ? `Pause after “${last}” (about ${spent} min). Check off finished activities to save your place.`
    : `Start “${required[0].title}” and save a note when you pause. Check it off once finished.`;
  return `${minutes} min session · ${total} min of required work. ${checkpoint}`;
}
