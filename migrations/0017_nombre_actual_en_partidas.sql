-- Nombre actual de cada integrante en sus partidas.
-- Al cambiar el nombre de un integrante se actualizan sus partidas, pero una
-- partida que estaba pendiente en un celular llegaba después con el nombre
-- viejo. Desde ahora el servidor guarda siempre el nombre actual; esta
-- migración corrige las que ya llegaron así. Los invitados no se tocan: quedan
-- con el nombre con que los anotaron.
UPDATE match_players
SET name = (SELECT m.name FROM members m WHERE m.id = match_players.member_id)
WHERE is_guest = 0
  AND EXISTS (
    SELECT 1 FROM members m
    WHERE m.id = match_players.member_id AND m.name <> match_players.name
  );
