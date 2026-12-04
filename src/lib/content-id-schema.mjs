const TOPIC_ID_SHAPE = /^D\d{2}\.T\d{3}$/;
const PATH_ID_SHAPE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function hasTopicIdShape(value) {
  if (typeof value !== "string") return false;
  const match = TOPIC_ID_SHAPE.exec(value);
  return match?.[0] === value;
}

export function hasPathIdShape(value) {
  if (typeof value !== "string") return false;
  const match = PATH_ID_SHAPE.exec(value);
  return match?.[0] === value;
}
