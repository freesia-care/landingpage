'use client';

export default function Completion({ id, name, completed }: { id: string; name: string; completed: boolean }) {
  return <form method="post" action="/admin/manage">
    <input type="hidden" name="action" value="consultation"/>
    <input type="hidden" name="id" value={id}/>
    <input type="hidden" name="status" value={completed ? 'pending' : 'done'}/>
    <label>
      <input type="checkbox" aria-label={name + ' 상담 완료'} defaultChecked={completed}
        onChange={event => event.currentTarget.form?.requestSubmit()}/>
      <span>상담 완료</span>
    </label>
  </form>;
}
