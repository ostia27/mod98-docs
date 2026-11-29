# Run state

```csharp
float hp = Api.Health;
float max = Api.MaxHealth;
Api.Heal(10f);
Api.Damage(5f);

int gold = Api.Currency;
Api.AddCurrency(250);
```

`Health` and `MaxHealth` return `0` during `Load()` before the player exists, then report live values (including in menus). Check `Api.IsRoundRunning` before modifying run state. Use `Api.TryGetState(out GameState state)` to read `Player`, `RoundRunning`, `Health`, `MaxHealth`, and `Currency` in one call.

`Heal` and `Damage` call `GameManager.AddHealth` and `GameManager.LoseHealth`, preserving clamping, death handling, and `HealthChanged` notifications. Note that the game negates negative inputs (`Heal(-5f)` deals 5 damage; `Damage(-5f)` heals 5).

`Currency` rounds to the nearest integer. `AddCurrency` updates run income and HUD popups, so call it after the HUD exists (for example inside an event handler, not `Load()`):

```csharp
Api.Events.EnemyKilled += () => Api.AddCurrency(1);
```

## Mod data folder

```csharp
string dir = Api.DataDirectory;   // %APPDATA%\Desktop Survivors 98\Modding
string path = Path.Combine(dir, "MyMod", "settings.json");
Directory.CreateDirectory(Path.GetDirectoryName(path)!);
```

Created on first access next to `save.dat`, so it survives game updates. Create your own subfolder inside it. Returns `""` if directory creation fails.
